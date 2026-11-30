import copy
import importlib.util
import json
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "tools" / "check_pr_matrix.py"
SPEC = importlib.util.spec_from_file_location("check_pr_matrix", MODULE_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)
MATRIX = json.loads(MODULE.MATRIX.read_text(encoding="utf-8"))


class PullRequestMatrixTests(unittest.TestCase):
    def test_current_snapshot_is_consistent(self):
        result = MODULE.validate(MATRIX)
        self.assertEqual(result["open_prs"], 21)
        self.assertEqual(result["moved_bases"], 5)

    def test_base_move_requires_risk_and_live_divergence(self):
        changed = copy.deepcopy(MATRIX)
        pr = changed["repositories"][0]["pull_requests"][0]
        pr["base"]["live_sha"] = "0" * 40
        with self.assertRaisesRegex(ValueError, "base movement mismatch"):
            MODULE.validate(changed)

    def test_unmergeable_pr_cannot_be_silently_downgraded(self):
        changed = copy.deepcopy(MATRIX)
        pr = next(
            p for repo in changed["repositories"] for p in repo["pull_requests"]
            if p["mergeable"] is False
        )
        pr["risks"].remove("not_mergeable")
        pr["risk_level"] = "medium"
        with self.assertRaisesRegex(ValueError, "mergeability mismatch"):
            MODULE.validate(changed)


if __name__ == "__main__":
    unittest.main()

