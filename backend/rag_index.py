"""Build/check the RAG index from the approved manifest (D-18, expanded v2).

Manifest v2 sources (owner-approved expansion 2026-12-13):
- content/profile/site-profile.json (profile)
- public/cv PDF (CV)
- GitHub public repos via unauthenticated REST (public info)
- content/knowledge-base/case-studies.json (published case-study copy,
  generated from src/lib/case-studies.ts by `npm run rag:export`)
- content/journal/*.md PUBLISHED entries only (drafts, _-files excluded)

Not indexed: journal drafts, personal FAQ (none supplied yet), anything
private. Only already-public site copy enters the index.

Usage:
  python backend/rag_index.py           # rebuild the index
  python backend/rag_index.py --check   # report pending changes, write nothing

Semi-automatic update workflow: run --check, review the diff report,
then run the build only after owner approval. No silent updates.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sqlite3
import urllib.request
from datetime import date
from pathlib import Path

from rag import DIM, DB_PATH, connect, embed

ROOT = Path(__file__).resolve().parent.parent
PROFILE = ROOT / "content" / "profile" / "site-profile.json"
CV = ROOT / "public" / "cv" / "nilupul-pathum.pdf"
CASE_STUDIES = ROOT / "content" / "knowledge-base" / "case-studies.json"
JOURNAL_DIR = ROOT / "content" / "journal"
GITHUB_USER = "nilupulpathum"
MANIFEST_VERSION = "v2 (D-18 expansion, owner-approved 2026-12-13)"


def profile_chunks() -> list[tuple[str, str, str]]:
    raw = json.loads(PROFILE.read_text(encoding="utf-8"))
    edu = raw.get("education", {})
    chunks = [
        ("site-profile.json", "profile",
         f"{raw['name']} — {raw['headline']} {raw.get('introduction', '')}"),
        ("site-profile.json", "profile",
         f"Education: {edu.get('degree', '')}, {edu.get('institution', '')}, "
         f"{edu.get('year', '')}. Location: {raw.get('location', '')}."),
        ("site-profile.json", "profile",
         f"Links: GitHub {raw.get('github', '')}, LinkedIn "
         f"{raw.get('linkedin', '')}, email {raw.get('email', '')}."),
    ]
    techs = raw.get("technologies") or []
    if techs:
        rendered = "; ".join(
            f"{group.get('group', '')}: {', '.join(group.get('items', []))}" for group in techs
        )
        chunks.append((
            "site-profile.json", "profile",
            f"Technologies Nilupul is familiar with — {rendered}.",
        ))
    return chunks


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


def case_study_chunks() -> list[tuple[str, str, str]]:
    payload = json.loads(CASE_STUDIES.read_text(encoding="utf-8"))
    chunks: list[tuple[str, str, str]] = []
    for study in payload.get("studies", []):
        source = f"case-studies.ts:{study['slug']}"
        repo = f" Repository: {study['repository']}." if study.get("repository") else ""
        chunks.append((
            source, "project",
            f"{study['name']}: {study['summary']} Status: {study['status']}. "
            f"Stack: {study['stack']}.{repo}",
        ))
        for section in study.get("sections", []):
            for para in section.get("paragraphs", []):
                chunks.append((
                    source, "project",
                    f"{study['name']} — {section['heading']}: {para[:1800]}",
                ))
    return chunks


def journal_chunks() -> list[tuple[str, str, str]]:
    chunks: list[tuple[str, str, str]] = []
    if not JOURNAL_DIR.exists():
        return chunks
    for path in sorted(JOURNAL_DIR.glob("*.md")):
        if path.name.startswith("_") or path.name == "README.md":
            continue
        raw = path.read_text(encoding="utf-8")
        match = re.match(r"^---\n([\s\S]*?)\n---\n?([\s\S]*)$", raw)
        if not match:
            continue
        meta: dict[str, str] = {}
        for line in match.group(1).split("\n"):
            if ":" in line:
                key, value = line.split(":", 1)
                meta[key.strip().lower()] = value.strip().strip("\"'")
        if meta.get("draft") == "true":
            continue
        title = meta.get("title", path.stem)
        source = f"journal/{path.name}"
        chunks.append((
            source, "journal",
            f"{title} ({meta.get('date', '')}): {meta.get('description', '')}".strip(),
        ))
        for para in [p.strip() for p in match.group(2).split("\n\n") if p.strip()]:
            if len(para) >= 40:
                chunks.append((source, "journal", f"{title}: {para[:1800]}"))
    return chunks


def collect_chunks() -> tuple[list[tuple[str, str, str]], list[str]]:
    """All manifest chunks except the manifest row itself, plus failures."""
    chunks: list[tuple[str, str, str]] = []
    skipped: list[str] = []
    chunks.extend(profile_chunks())
    for label, fn in (
        ("cv", cv_chunks),
        ("github", github_chunks),
        ("case-studies", case_study_chunks),
        ("journal", journal_chunks),
    ):
        try:
            chunks.extend(fn())
        except Exception as exc:  # keep the loop alive; report follows
            skipped.append(f"{label} ({exc})")
    skipped.append("personal FAQ (does not exist yet)")
    return chunks, skipped


def combined_hash(chunks: list[tuple[str, str, str]]) -> str:
    digest = hashlib.sha256()
    for source, _category, text in sorted(chunks):
        digest.update(source.encode() + b"\0" + text.encode() + b"\0")
    return digest.hexdigest()


def manifest_chunk(chunks: list[tuple[str, str, str]]) -> tuple[str, str, str]:
    return (
        "manifest", "meta",
        f"Indexed {date.today().isoformat()} per D-18 manifest {MANIFEST_VERSION}. "
        f"sha256:{combined_hash(chunks)}",
    )


def build() -> None:
    chunks, skipped = collect_chunks()
    all_chunks = chunks + [manifest_chunk(chunks)]

    texts = [text for _, _, text in all_chunks]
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
        for (source, category, text), vector in zip(all_chunks, vectors):
            rowid = db.execute(
                "INSERT INTO chunks (source, category, text) VALUES (?, ?, ?)",
                [source, category, text],
            ).lastrowid
            db.execute(
                "INSERT INTO vec_items (rowid, embedding) VALUES (?, ?)",
                (rowid, sqlite_vec.serialize_float32(list(vector))),
            )
            db.execute("INSERT INTO fts (text, chunk_id) VALUES (?, ?)", [text, rowid])
        db.commit()
    finally:
        db.close()

    by_cat: dict[str, int] = {}
    for _, category, _ in all_chunks:
        by_cat[category] = by_cat.get(category, 0) + 1
    print(f"indexed {len(all_chunks)} chunks: {by_cat}")
    print(f"skipped: {skipped}")


def check() -> int:
    """Diff current sources against the stored index. Writes nothing.
    Exit 0 = index current, 3 = changes pending (owner approval needed)."""
    if not DB_PATH.exists():
        print("check: no index exists yet — run a build after owner approval")
        return 3
    chunks, skipped = collect_chunks()
    db = sqlite3.connect(DB_PATH)
    try:
        stored = {
            (source, text)
            for source, text in db.execute(
                "SELECT source, text FROM chunks WHERE source != 'manifest'"
            )
        }
    finally:
        db.close()
    current = {(source, text) for source, _category, text in chunks}
    added = sorted(current - stored)
    removed = sorted(stored - current)
    print(f"check: {len(current)} source chunks, {len(stored)} indexed chunks")
    for label, rows in (("added", added), ("removed", removed)):
        if rows:
            print(f"{label} ({len(rows)}):")
            for source, text in rows:
                print(f"  [{source}] {text[:120]}")
        else:
            print(f"{label}: none")
    print(f"skipped: {skipped}")
    pending = bool(added or removed)
    print("check: CHANGES PENDING — rebuild only after owner approval" if pending else "check: index is current")
    return 3 if pending else 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="report pending changes, write nothing")
    args = parser.parse_args()
    if args.check:
        raise SystemExit(check())
    build()
