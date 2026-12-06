"""Build the RAG index from the D-18 approved manifest only.

Sources: site-profile.json (profile), public/cv PDF (CV), GitHub public
repos via unauthenticated REST (public info). Project docs, journal and
FAQ are NOT indexed: projects are unverified, journal is empty, no FAQ
exists yet. Prints a manifest report (indexed + skipped) for the
semi-automatic update workflow in AGENTS.md.

Run: backend/.venv/Scripts/python backend/rag_index.py
"""
from __future__ import annotations

import json
import sqlite3
import urllib.request
from pathlib import Path

from rag import DIM, connect, embed

ROOT = Path(__file__).resolve().parent.parent
PROFILE = ROOT / "content" / "profile" / "site-profile.json"
CV = ROOT / "public" / "cv" / "nilupul-pathum.pdf"
GITHUB_USER = "nilupulpathum"


def profile_chunks() -> list[tuple[str, str, str]]:
    raw = json.loads(PROFILE.read_text(encoding="utf-8"))
    edu = raw.get("education", {})
    return [
        ("site-profile.json", "profile",
         f"{raw['name']} — {raw['headline']} {raw.get('introduction', '')}"),
        ("site-profile.json", "profile",
         f"Education: {edu.get('degree', '')}, {edu.get('institution', '')}, "
         f"{edu.get('year', '')}. Location: {raw.get('location', '')}."),
        ("site-profile.json", "profile",
         f"Links: GitHub {raw.get('github', '')}, LinkedIn "
         f"{raw.get('linkedin', '')}, email {raw.get('email', '')}."),
    ]


def cv_chunks() -> list[tuple[str, str, str]]:
    from pypdf import PdfReader

    reader = PdfReader(str(CV))
    chunks: list[tuple[str, str, str]] = []
    for page in reader.pages:
        text = (page.extract_text() or "").strip()
        for para in [p.strip() for p in text.split("\n\n") if p.strip()]:
            if len(para) >= 40:
                chunks.append(("nilupul-pathum.pdf", "cv", para[:2000]))
    return chunks


def github_chunks() -> list[tuple[str, str, str]]:
    req = urllib.request.Request(
        f"https://api.github.com/users/{GITHUB_USER}/repos?per_page=100",
        headers={"User-Agent": "nilupul-portfolio", "Accept": "application/vnd.github+json"},
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        repos = json.load(res)
    chunks: list[tuple[str, str, str]] = []
    for repo in repos:
        if repo.get("private"):
            continue
        desc = (repo.get("description") or "no description").strip()
        chunks.append((
            f"github.com/{repo['full_name']}",
            "github",
            f"{repo['name']}: {desc} Language: {repo.get('language') or 'unknown'}. "
            f"Stars: {repo.get('stargazers_count', 0)}. {repo.get('html_url', '')}",
        ))
    return chunks


def build() -> None:
    chunks: list[tuple[str, str, str]] = []
    skipped: list[str] = []
    chunks.extend(profile_chunks())
    chunks.append(("manifest", "meta", "Indexed 2026-12-06 per D-18."))
    try:
        cv = cv_chunks()
        chunks.extend(cv)
    except Exception as exc:
        skipped.append(f"cv ({exc})")
    try:
        gh = github_chunks()
        chunks.extend(gh)
    except Exception as exc:
        skipped.append(f"github ({exc})")
    skipped.extend([
        "content/projects/*.md (unverified, D-18)",
        "content/journal/* (empty)",
        "personal FAQ (does not exist yet)",
    ])

    texts = [text for _, _, text in chunks]
    vectors = embed(texts)

    import sqlite_vec

    db = connect()
    try:
        db.execute("DROP TABLE IF EXISTS chunks")
        db.execute("DROP TABLE IF EXISTS vec_items")
        db.execute("DROP TABLE IF EXISTS fts")
        db.execute("CREATE TABLE chunks (id INTEGER PRIMARY KEY, source TEXT, category TEXT, text TEXT)")
        db.execute(f"CREATE VIRTUAL TABLE vec_items USING vec0(embedding float[{DIM}])")
        db.execute("CREATE VIRTUAL TABLE fts USING fts5(text, chunk_id UNINDEXED)")
        for (source, category, text), vector in zip(chunks, vectors):
            rowid = db.execute(
                "INSERT INTO chunks (source, category, text) VALUES (?, ?, ?)",
                [source, category, text],
            ).lastrowid
            db.execute(
                "INSERT INTO vec_items (rowid, embedding) VALUES (?, ?)",
                [rowid, sqlite_vec.serialize_float32(list(vector))],
            )
            db.execute("INSERT INTO fts (text, chunk_id) VALUES (?, ?)", [text, rowid])
        db.commit()
    finally:
        db.close()

    by_cat: dict[str, int] = {}
    for _, category, _ in chunks:
        by_cat[category] = by_cat.get(category, 0) + 1
    print(f"indexed {len(chunks)} chunks: {by_cat}")
    print(f"skipped: {skipped}")


if __name__ == "__main__":
    build()
