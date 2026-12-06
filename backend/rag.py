"""RAG store: bge-small-en-v1.5 embeddings (D-05) over sqlite-vec + FTS5
hybrid retrieval (D-06). Only D-18 approved sources are ever indexed.

DB lives at backend/data/rag.sqlite (git-ignored derived artifact).
chunks: id, source, category, text (all indexed rows verified=true).
vec_items: vec0(embedding float[384]) aligned by rowid.
fts: FTS5 over chunk text for the keyword half of hybrid search.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "data" / "rag.sqlite"
DIM = 384
TOP_K = 4

_model = None


def get_model():
    global _model
    if _model is None:
        from fastembed import TextEmbedding

        _model = TextEmbedding("BAAI/bge-small-en-v1.5")
    return _model


def embed(texts: list[str]) -> list[list[float]]:
    return [list(map(float, vec)) for vec in get_model().embed(texts)]


def connect() -> sqlite3.Connection:
    import sqlite_vec

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.enable_load_extension(True)
    sqlite_vec.load(db)
    db.enable_load_extension(False)
    return db


def retrieve(question: str, k: int = TOP_K) -> list[dict[str, str]]:
    """Hybrid recall: cosine neighbours + BM25, merged by rank fusion.
    Missing or empty DB yields [] — the loop then answers from the LLM
    alone and says what it does not know. Never raises."""
    try:
        if not DB_PATH.exists():
            return []
        (query_vec,) = embed([question])
        return _search(question, query_vec, k)
    except Exception:
        return []


def _search(question: str, query_vec: list[float], k: int) -> list[dict[str, str]]:
    import sqlite_vec

    db = connect()
    try:
        rows = db.execute("SELECT COUNT(*) FROM chunks").fetchone()
        if not rows or rows[0] == 0:
            return []
        blob = sqlite_vec.serialize_float32(query_vec)
        vec_hits = db.execute(
            "SELECT rowid, distance FROM vec_items"
            " WHERE embedding MATCH ? ORDER BY distance LIMIT ?",
            [blob, k * 2],
        ).fetchall()
        try:
            fts_hits = db.execute(
                "SELECT chunk_id, bm25(fts) AS score FROM fts"
                " WHERE fts MATCH ? ORDER BY score LIMIT ?",
                [question, k * 2],
            ).fetchall()
        except sqlite3.OperationalError:
            fts_hits = []
        fused: dict[int, float] = {}
        for rank, (rowid, _dist) in enumerate(vec_hits):
            fused[rowid] = fused.get(rowid, 0.0) + 1.0 / (60 + rank)
        for rank, (rowid, _score) in enumerate(fts_hits):
            fused[rowid] = fused.get(rowid, 0.0) + 1.0 / (60 + rank)
        top = sorted(fused, key=lambda rid: -fused[rid])[:k]
        if not top:
            return []
        meta = {
            row[0]: (row[1], row[2])
            for row in db.execute(
                f"SELECT id, source, text FROM chunks WHERE id IN ({','.join('?' * len(top))})",
                top,
            ).fetchall()
        }
        return [
            {"text": meta[rid][1], "source": meta[rid][0]}
            for rid in top
            if rid in meta
        ]
    finally:
        db.close()
