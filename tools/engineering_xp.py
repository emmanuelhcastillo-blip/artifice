#!/usr/bin/env python3
"""Compute TRÍADA XP from reviewed engineering evidence."""
import argparse
import fcntl
import json
import math
import os
import re
import tempfile
from pathlib import Path

LEDGER = Path(__file__).resolve().parents[1] / "ENGINEERING_LEDGER.json"
REPOSITORIES = {"artifice", "forja-prism-engine", "mythos-narrative-engine"}
XP = {
    "bug_regression": 10,
    "verified_subsystem": 30,
    "performance": 50,
    "integration": 100,
    "rendered_improvement": 150,
    "android_execution": 200,
    "milestone": 300,
    "unverified_claim": -100,
    "critical_regression": -200,
    "fabricated_evidence": -500,
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def number(value):
    return type(value) is int or (type(value) is float and math.isfinite(value))


def validate_benchmark(benchmark):
    require(isinstance(benchmark, dict), "Performance evidence needs a benchmark")
    before, after = benchmark.get("before"), benchmark.get("after")
    better = benchmark.get("better")
    require(number(before) and number(after) and nonempty(benchmark.get("unit"))
            and better in ("lower", "higher"), "Invalid benchmark values")
    improved = after < before if better == "lower" else after > before
    require(improved, "Benchmark must improve on its baseline")


def validate_evidence(category, commits, evidence):
    require(isinstance(evidence, dict), "Missing evidence")
    for field in ("procedure", "environment"):
        require(nonempty(evidence.get(field)), f"Evidence needs {field}")
    metrics = evidence.get("metrics")
    require(isinstance(metrics, dict) and metrics
            and all(nonempty(key) and number(value) for key, value in metrics.items()),
            "Evidence needs named numeric metrics")

    outcome = "passed" if XP[category] > 0 else "confirmed"
    require(evidence.get("outcome") == outcome, f"Evidence outcome must be {outcome}")
    if category == "bug_regression":
        require(evidence.get("baseline_outcome") == "failed", "Regression needs a failed baseline")
    if category == "performance":
        validate_benchmark(evidence.get("benchmark"))
    if category == "integration":
        require(len(commits) >= 2 and evidence.get("level") == "end_to_end",
                "Integration needs two engine revisions and end-to-end evidence")
    if category == "rendered_improvement":
        require(evidence.get("level") == "visual", "Graphics evidence needs a rendered visual")
    if category == "android_execution":
        require(evidence.get("level") in ("android_emulator", "android_device"),
                "Android XP requires execution in an emulator or on a device")
    if category in {"rendered_improvement", "android_execution", "milestone"} or XP[category] < 0:
        reference = evidence.get("artifact")
        require(nonempty(reference) and reference.startswith("https://"),
                "Evidence needs a reviewable HTTPS artifact or record")


def score(ledger):
    require(isinstance(ledger, dict) and type(ledger.get("version")) is int
            and ledger["version"] == 1 and isinstance(ledger.get("entries"), list),
            "Unsupported ledger format")
    seen = set()
    total = 0
    for entry in ledger["entries"]:
        require(isinstance(entry, dict), "Ledger entry must be an object")
        identifier = entry.get("id")
        require(nonempty(identifier) and re.fullmatch(r"[a-z0-9][a-z0-9-]{0,95}", identifier),
                "Invalid entry ID")
        require(identifier not in seen, f"Duplicate entry ID: {identifier}")
        seen.add(identifier)
        category = entry.get("category")
        require(isinstance(category, str) and category in XP, "Unsupported XP category")
        require(nonempty(entry.get("summary")), "Missing entry summary")
        commits = entry.get("commits")
        require(isinstance(commits, dict) and commits and commits.keys() <= REPOSITORIES
                and all(isinstance(sha, str) and re.fullmatch(r"[0-9a-f]{40}", sha)
                        for sha in commits.values()), "Use full Git commit SHAs for authorized repositories")
        validate_evidence(category, commits, entry.get("evidence"))
        total += XP[category]
    return total


def read_json(path):
    return path.read_text(encoding="utf-8")


def record(path, entry):
    directory_fd = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
    temporary = None
    try:
        fcntl.flock(directory_fd, fcntl.LOCK_EX)
        ledger = json.loads(read_json(path))
        score(ledger)
        ledger["entries"].append(entry)
        total = score(ledger)
        with tempfile.NamedTemporaryFile(
            dir=path.parent, prefix=f".{path.name}.", delete=False, mode="w", encoding="utf-8",
        ) as output:
            temporary = Path(output.name)
            os.fchmod(output.fileno(), path.stat().st_mode & 0o777)
            json.dump(ledger, output, indent=2, ensure_ascii=False, allow_nan=False)
            output.write("\n")
            output.flush()
            os.fsync(output.fileno())
        temporary.replace(path)
        os.fsync(directory_fd)
        return total
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
        os.close(directory_fd)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ledger", type=Path, default=LEDGER)
    commands = parser.add_subparsers(dest="action", required=True)
    commands.add_parser("check")
    commands.add_parser("record").add_argument("entry", type=Path)
    args = parser.parse_args()
    try:
        if args.action == "record":
            total = record(args.ledger, json.loads(read_json(args.entry)))
        else:
            total = score(json.loads(read_json(args.ledger)))
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Ledger inválido. {exc}\n")
    print(f"TRÍADA XP: {total:+d}")


if __name__ == "__main__":
    main()
