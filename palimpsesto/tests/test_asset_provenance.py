import importlib.util
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest import mock

MODULE_PATH = Path(__file__).resolve().parents[1] / "tools" / "check_asset_provenance.py"
SPEC = importlib.util.spec_from_file_location("check_asset_provenance", MODULE_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class AssetProvenanceTests(unittest.TestCase):
    def test_current_manifest_covers_assets_and_generators(self):
        MODULE.validate()

    def test_unlisted_asset_fails_closed(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            shutil.copytree(MODULE.ROOT / "palimpsesto", root / "palimpsesto")
            (root / "palimpsesto" / "unlisted.png").write_bytes(b"not-an-imported-asset")
            with mock.patch.object(MODULE, "ROOT", root), mock.patch.object(
                MODULE, "MANIFEST", root / "palimpsesto" / "assets" / "provenance.json"
            ):
                with self.assertRaisesRegex(ValueError, "missing=.*unlisted.png"):
                    MODULE.validate()


if __name__ == "__main__":
    unittest.main()

