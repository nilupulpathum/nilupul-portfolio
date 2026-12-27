"""Offline unit tests for the local Python avatar backend (no network/Groq calls)."""
from __future__ import annotations

import unittest

import rag_index
import speech


class SpeechChunksTests(unittest.TestCase):
    def test_short_text_single_chunk(self) -> None:
        self.assertEqual(list(speech.speech_chunks("  Hello   world.  ")), ["Hello world."])

    def test_splits_on_sentence_boundary_under_limit(self) -> None:
        text = (
            "First sentence about Nilupul studying Computer Science at UCSC. "
            "Second sentence describing YouthNexus, ArchGuard, and ComfyUI-DLSS5-Neural. "
            "Third sentence explaining the local RAG pipeline and Groq speech."
        )
        chunks = list(speech.speech_chunks(text))
        self.assertGreaterEqual(len(chunks), 2)
        for chunk in chunks:
            self.assertLessEqual(len(chunk), speech.ORPHEUS_LIMIT)
        self.assertEqual(" ".join(chunks), text)

    def test_hard_splits_overlong_token(self) -> None:
        token = "a" * (speech.ORPHEUS_LIMIT + 25)
        chunks = list(speech.speech_chunks(token))
        self.assertEqual(len(chunks), 2)
        self.assertEqual(len(chunks[0]), speech.ORPHEUS_LIMIT)
        self.assertEqual(len(chunks[1]), 25)


class RagIndexTests(unittest.TestCase):
    def test_profile_chunks_include_profile_and_technologies(self) -> None:
        chunks = rag_index.profile_chunks()
        self.assertGreaterEqual(len(chunks), 4)
        self.assertTrue(all(src == "site-profile.json" and cat == "profile" for src, cat, _ in chunks))
        self.assertTrue(any("Technologies Nilupul is familiar with" in text for _, _, text in chunks))

    def test_combined_hash_is_order_independent(self) -> None:
        a = [("s1", "profile", "alpha"), ("s2", "project", "beta")]
        b = [("s2", "project", "beta"), ("s1", "profile", "alpha")]
        self.assertEqual(rag_index.combined_hash(a), rag_index.combined_hash(b))

    def test_journal_chunks_skip_template_and_readme(self) -> None:
        chunks = rag_index.journal_chunks()
        sources = {src for src, _, _ in chunks}
        self.assertNotIn("journal/_template.md", sources)
        self.assertNotIn("journal/README.md", sources)


if __name__ == "__main__":
    unittest.main()
