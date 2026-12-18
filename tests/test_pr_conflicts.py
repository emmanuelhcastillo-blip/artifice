import copy
import json
import unittest
from pathlib import Path

from tools.check_pr_conflicts import validate


DATA = json.loads(
    (Path(__file__).resolve().parents[1] / "planning" / "pr-merge-conflicts.json")
    .read_text(encoding="utf-8")
)


class ConflictSnapshotTests(unittest.TestCase):
    def test_snapshot(self):
        self.assertEqual(validate(DATA)["conflict_regions"], 6)

    def test_rejects_unaccounted_overlap(self):
        broken = copy.deepcopy(DATA)
        broken["cases"][0]["content_merges"].pop()
        with self.assertRaisesRegex(ValueError, "account"):
            validate(broken)

    def test_rejects_inflated_summary(self):
        broken = copy.deepcopy(DATA)
        broken["summary"]["conflict_regions"] += 1
        with self.assertRaisesRegex(ValueError, "summary mismatch"):
            validate(broken)


if __name__ == "__main__":
    unittest.main()
