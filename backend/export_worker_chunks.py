"""Export the built RAG index (backend/data/rag.sqlite) to
worker/src/chunks.json for the Cloudflare Worker avatar backend.

Vectors come from the existing fastembed bge-small-en-v1.5 index —
the same model the Worker queries via Workers AI, so the stored
vectors stay compatible. The manifest/meta chunk is excluded.

Run (after rebuilding the index, before deploying the Worker):
  backend/.venv/Scripts/python backend/export_worker_chunks.py
"""
from __future__ import annotations

import json
import struct

from rag import DB_PATH, connect

OUT = DB_PATH.parent.parent.parent / "worker" / "src" / "chunks.json"


def main() -> None:
    db = connect()
    try:
        rows = db.execute(
            "SELECT id, source, category, text FROM chunks WHERE source != 'manifest' ORDER BY id"
        ).fetchall()
        vectors = {
            rowid: list(struct.unpack(f"<{len(blob) // 4}f", blob))
            for rowid, blob in db.execute("SELECT rowid, embedding FROM vec_items")
        }
    finally:
        db.close()

    chunks = [
        {"source": source, "category": category, "text": text, "embedding": vectors[rowid]}
        for rowid, source, category, text in rows
    ]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(chunks), encoding="utf-8")
    print(f"wrote {OUT} ({len(chunks)} chunks)")


if __name__ == "__main__":
    main()
