import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from engineering_xp import record, score


class EngineeringXpTests(unittest.TestCase):
    def setUp(self):
        self.entry = {
            "id": "checkpoint-staging",
            "category": "bug_regression",
            "summary": "Preserve the recovery checkpoint after an interrupted write.",
            "commits": {"artifice": "a" * 40},
            "evidence": {
                "procedure": "godot --headless --script tests/playthrough.gd",
                "environment": "Godot 4.6.3 on Linux",
                "outcome": "passed",
                "baseline_outcome": "failed",
                "metrics": {"failed_regressions_after": 0},
            },
        }
        self.ledger = {"version": 1, "entries": [self.entry]}

    def test_derived_score_and_duplicate_id(self):
        self.assertEqual(score(self.ledger), 10)
        self.ledger["entries"].append(dict(self.entry))
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            score(self.ledger)

    def test_rejects_non_commit_evidence_and_promise_based_scores(self):
        self.entry["commits"]["artifice"] = "main"
        with self.assertRaisesRegex(ValueError, "commit"):
            score(self.ledger)
        self.entry["commits"]["artifice"] = "a" * 40
        self.entry["category"] = "lines_of_code"
        with self.assertRaisesRegex(ValueError, "category"):
            score(self.ledger)

    def test_performance_must_actually_improve(self):
        self.entry["category"] = "performance"
        self.entry["evidence"]["benchmark"] = {
            "before": 12, "after": 11, "unit": "ms", "better": "lower",
        }
        self.assertEqual(score(self.ledger), 50)
        self.entry["evidence"]["benchmark"]["after"] = 13
        with self.assertRaisesRegex(ValueError, "improve"):
            score(self.ledger)

    def test_apk_export_is_not_execution_evidence(self):
        self.entry["category"] = "android_execution"
        self.entry["evidence"]["level"] = "apk_export"
        with self.assertRaisesRegex(ValueError, "execution"):
            score(self.ledger)
        self.entry["evidence"]["level"] = "android_emulator"
        self.entry["evidence"]["artifact"] = "https://example.com/logcat"
        self.assertEqual(score(self.ledger), 200)

    def test_two_engine_revisions_needed_for_integration(self):
        self.entry["category"] = "integration"
        self.entry["evidence"]["level"] = "end_to_end"
        with self.assertRaisesRegex(ValueError, "Integration"):
            score(self.ledger)
        self.entry["commits"]["forja-prism-engine"] = "b" * 40
        self.assertEqual(score(self.ledger), 100)

    def test_failed_claim_penalties_and_regression_evidence(self):
        self.entry["evidence"]["artifact"] = "https://example.com/evidence"
        for category, points in (
            ("unverified_claim", -100), ("critical_regression", -200),
            ("fabricated_evidence", -500),
        ):
            with self.subTest(category=category):
                self.entry["category"] = category
                with self.assertRaisesRegex(ValueError, "confirmed"):
                    score(self.ledger)
                self.entry["evidence"]["outcome"] = "confirmed"
                self.assertEqual(score(self.ledger), points)
                self.entry["evidence"]["outcome"] = "passed"
        self.entry["category"] = "bug_regression"
        del self.entry["evidence"]["baseline_outcome"]
        with self.assertRaisesRegex(ValueError, "baseline"):
            score(self.ledger)

    def test_record_preserves_ledger_when_append_is_invalid(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "ENGINEERING_LEDGER.json"
            path.write_text(json.dumps({"version": 1, "entries": []}))
            self.assertEqual(record(path, self.entry), 10)
            saved = path.read_bytes()
            with self.assertRaisesRegex(ValueError, "Duplicate"):
                record(path, self.entry)
            self.assertEqual(path.read_bytes(), saved)


if __name__ == "__main__":
    unittest.main()
