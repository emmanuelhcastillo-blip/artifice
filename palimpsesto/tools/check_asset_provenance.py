#!/usr/bin/env python3
"""Validate Palimpsesto asset provenance and generator coverage."""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "palimpsesto" / "assets" / "provenance.json"
ASSET_SUFFIXES = {
    ".svg", ".png", ".jpg", ".jpeg", ".webp", ".glb", ".gltf", ".obj",
    ".wav", ".ogg", ".mp3", ".ttf", ".otf", ".gdshader",
}
GENERATOR_MARKERS = (
    "Image.create(", "SphereMesh.new(", "BoxMesh.new(", "CylinderMesh.new(",
    "TorusMesh.new(", "ArrayMesh.new(", "PlaneMesh.new(", "AudioStreamWAV.new(",
    "Animation.new(", "StandardMaterial3D.new(", "ShaderMaterial.new(",
    "MultiMesh.new(",
)


def fail(message):
    raise ValueError(message)


def git_blob_sha(path):
    data = path.read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def records(manifest):
    for section in ("assets", "generators", "runtime_dependencies"):
        for record in manifest.get(section, []):
            yield section, record


def validate():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest.get("schema_version") != 1:
        fail("unsupported provenance schema")
    if not re.fullmatch(r"[0-9a-f]{40}", manifest.get("audited_revision", "")):
        fail("audited_revision must be a full commit SHA")

    seen_ids = set()
    listed_assets = set()
    listed_generators = set()
    for section, record in records(manifest):
        identifier = record.get("id")
        if not isinstance(identifier, str) or not identifier or identifier in seen_ids:
            fail("record IDs must be unique and nonempty")
        seen_ids.add(identifier)
        for key in ("kind", "rights_holder", "decision"):
            if not isinstance(record.get(key), str) or not record[key]:
                fail(f"{identifier} needs {key}")
        source = record.get("source", {})
        if not source.get("repository") or not re.fullmatch(r"[0-9a-f]{40}", source.get("revision", "")):
            fail(f"{identifier} needs a pinned source")
        terms = record.get("terms", {})
        if not terms.get("license_ref") or not terms.get("evidence"):
            fail(f"{identifier} needs license terms and evidence")
        files = record.get("files")
        if not isinstance(files, list) or not files:
            fail(f"{identifier} needs files")
        for item in files:
            relative = item.get("path", "")
            if not relative.startswith("palimpsesto/") or ".." in Path(relative).parts:
                fail(f"invalid path: {relative}")
            path = ROOT / relative
            if not path.is_file():
                fail(f"missing file: {relative}")
            expected = item.get("blob_sha", "")
            actual = git_blob_sha(path)
            if actual != expected:
                fail(f"blob mismatch: {relative}: {actual} != {expected}")
            if section == "assets":
                if relative in listed_assets:
                    fail(f"duplicate asset path: {relative}")
                listed_assets.add(relative)
            elif section == "generators":
                listed_generators.add(relative)

    discovered_assets = {
        path.relative_to(ROOT).as_posix()
        for path in (ROOT / "palimpsesto").rglob("*")
        if path.is_file() and path.suffix.lower() in ASSET_SUFFIXES
    }
    if discovered_assets != listed_assets:
        fail("asset coverage mismatch: missing=" + repr(sorted(discovered_assets - listed_assets))
             + " extra=" + repr(sorted(listed_assets - discovered_assets)))

    discovered_generators = set()
    for path in (ROOT / "palimpsesto").rglob("*.gd"):
        text = path.read_text(encoding="utf-8")
        if any(marker in text for marker in GENERATOR_MARKERS):
            discovered_generators.add(path.relative_to(ROOT).as_posix())
    if discovered_generators != listed_generators:
        fail("generator coverage mismatch: missing=" + repr(sorted(discovered_generators - listed_generators))
             + " extra=" + repr(sorted(listed_generators - discovered_generators)))

    summary = manifest.get("audit_summary", {})
    expected = {
        "checked_in_asset_files": len(listed_assets),
        "generator_source_files": len(listed_generators),
        "vendored_runtime_files": sum(len(record["files"]) for record in manifest["runtime_dependencies"]),
        "external_binary_assets": 0,
        "unresolved_asset_paths": 0,
    }
    if summary != expected:
        fail(f"audit_summary mismatch: {summary!r} != {expected!r}")
    print("PALIMPSESTO_PROVENANCE_OK: "
          f"{len(listed_assets)} assets, {len(listed_generators)} generators, "
          f"{expected['vendored_runtime_files']} pinned runtime files, 0 unresolved")


if __name__ == "__main__":
    try:
        validate()
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        sys.exit(f"PALIMPSESTO_PROVENANCE_FAILED: {exc}")

