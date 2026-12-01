#!/usr/bin/env python3
"""Validate the bounded three-way merge reproduction for T00-08."""
import argparse
import json
import re
from pathlib import Path

DEFAULT = Path(__file__).resolve().parents[1] / "planning" / "pr-merge-conflicts.json"
AUTHORIZED = {
    "emmanuelhcastillo-blip/artifice",
    "emmanuelhcastillo-blip/forja-prism-engine",
    "emmanuelhcastillo-blip/mythos-narrative-engine",
}
SHA = re.compile(r"[0-9a-f]{40}")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(data):
    require(data.get("schema") == "triad.pr-merge-conflicts" and data.get("version") == 1,
            "unsupported conflict snapshot")
    cases = data.get("cases")
    require(isinstance(cases, list) and cases, "cases must be a non-empty list")
    seen = set()
    conflict_paths = conflict_regions = conflicted = clean = 0
    for case in cases:
        key = (case.get("repository"), case.get("pull_request"))
        require(key not in seen, f"duplicate case: {key}")
        seen.add(key)
        require(key[0] in AUTHORIZED and type(key[1]) is int and key[1] > 0,
                f"unauthorized or invalid case: {key}")
        for name in ("head_sha", "live_base_sha", "merge_base_sha"):
            require(isinstance(case.get(name), str) and SHA.fullmatch(case[name]),
                    f"{key} has invalid {name}")
        require(type(case.get("ahead_by")) is int and case["ahead_by"] > 0
                and type(case.get("behind_by")) is int and case["behind_by"] > 0,
                f"{key} is not a diverged case")
        overlaps = case.get("overlapping_paths")
        merges = case.get("content_merges")
        require(isinstance(overlaps, list) and len(overlaps) == len(set(overlaps)),
                f"{key} has duplicate overlaps")
        require(isinstance(merges, list) and {item.get("path") for item in merges} == set(overlaps),
                f"{key} does not account for every overlapping path")
        regions = 0
        for merge in merges:
            require(type(merge.get("conflict_regions")) is int and merge["conflict_regions"] >= 0,
                    f"{key} has invalid conflict count")
            expected_exit = min(merge["conflict_regions"], 127)
            require(merge.get("exit_code") == expected_exit,
                    f"{key} has an inconsistent git merge-file exit code")
            regions += merge["conflict_regions"]
        result = "conflicted" if regions else "clean"
        require(case.get("result") == result, f"{key} result does not match reproduced regions")
        require(isinstance(case.get("suites_to_rerun"), list) and case["suites_to_rerun"],
                f"{key} needs a concrete verification suite")
        if regions:
            conflicted += 1
            conflict_paths += sum(item["conflict_regions"] > 0 for item in merges)
            conflict_regions += regions
        else:
            clean += 1
    summary = data.get("summary", {})
    expected = {
        "cases": len(cases),
        "conflicted_cases": conflicted,
        "clean_diverged_cases": clean,
        "conflict_paths": conflict_paths,
        "conflict_regions": conflict_regions,
    }
    require(summary == expected, f"summary mismatch: expected {expected}")
    return expected


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DEFAULT)
    args = parser.parse_args()
    try:
        result = validate(json.loads(args.data.read_text(encoding="utf-8")))
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        parser.exit(1, f"Snapshot de conflictos inválido. {exc}\n")
    print("T00-08_OK: " + ", ".join(f"{key}={value}" for key, value in result.items()))


if __name__ == "__main__":
    main()
