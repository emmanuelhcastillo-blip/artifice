#!/usr/bin/env python3
"""Validate the pinned TRÍADA open-PR risk matrix."""
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MATRIX = ROOT / "planning" / "open-pr-risk.json"
REPOSITORIES = {
    "emmanuelhcastillo-blip/artifice",
    "emmanuelhcastillo-blip/forja-prism-engine",
    "emmanuelhcastillo-blip/mythos-narrative-engine",
}
RISK_VALUES = {
    "draft", "stacked_on_open_pr", "not_mergeable", "head_behind_base",
    "no_ci_observed_for_head", "latest_ci_failure",
    "base_ref_moved_since_pr_snapshot", "head_behind_live_base",
}
SHA = re.compile(r"[0-9a-f]{40}")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(matrix):
    require(matrix.get("schema_version") == 1, "unsupported matrix schema")
    datetime.fromisoformat(matrix["generated_at"].replace("Z", "+00:00"))
    repos = matrix.get("repositories")
    require(isinstance(repos, list) and {r.get("repository") for r in repos} == REPOSITORIES,
            "matrix must contain exactly the authorized repositories")
    seen = set()
    all_prs = []
    for repo in repos:
        name = repo["repository"]
        prs = repo.get("pull_requests")
        require(isinstance(prs, list) and repo.get("open_pr_count") == len(prs),
                f"invalid open PR count for {name}")
        for pr in prs:
            key = (name, pr.get("number"))
            require(key not in seen and type(pr.get("number")) is int and pr["number"] > 0,
                    f"duplicate or invalid PR: {key}")
            seen.add(key)
            require(pr.get("url") == f"https://github.com/{name}/pull/{pr['number']}",
                    f"invalid PR URL: {key}")
            head, base = pr.get("head", {}), pr.get("base", {})
            require(SHA.fullmatch(head.get("sha", ""))
                    and SHA.fullmatch(base.get("reported_sha", ""))
                    and SHA.fullmatch(base.get("live_sha", "")),
                    f"full SHAs required: {key}")
            divergence = pr.get("divergence", {})
            require(divergence.get("against") == "live_base_ref"
                    and divergence.get("status") in {"ahead", "behind", "diverged", "identical"}
                    and all(type(divergence.get(field)) is int and divergence[field] >= 0
                            for field in ("ahead_by", "behind_by", "total_commits", "files_changed")),
                    f"invalid live-base divergence: {key}")
            suites = pr.get("suites")
            require(isinstance(suites, list), f"invalid suite list: {key}")
            for suite in suites:
                require(suite.get("name") and suite.get("path")
                        and type(suite.get("run_id")) is int
                        and suite.get("url", "").startswith("https://github.com/"),
                        f"invalid suite evidence: {key}")
            risks = pr.get("risks")
            require(isinstance(risks, list) and len(risks) == len(set(risks))
                    and set(risks) <= RISK_VALUES,
                    f"invalid risks: {key}")
            require(("stacked_on_open_pr" in risks) == (base.get("open_parent_pr") is not None),
                    f"stack relation mismatch: {key}")
            require(("not_mergeable" in risks) == (pr.get("mergeable") is False),
                    f"mergeability mismatch: {key}")
            require(("no_ci_observed_for_head" in risks) == (len(suites) == 0),
                    f"CI absence mismatch: {key}")
            require(("latest_ci_failure" in risks)
                    == any(s.get("conclusion") == "failure" for s in suites),
                    f"CI failure mismatch: {key}")
            require(("base_ref_moved_since_pr_snapshot" in risks)
                    == (base["reported_sha"] != base["live_sha"]),
                    f"base movement mismatch: {key}")
            require(("head_behind_live_base" in risks)
                    == (divergence["behind_by"] > 0),
                    f"behind-base mismatch: {key}")
            high = any(r in risks for r in (
                "not_mergeable", "latest_ci_failure",
                "base_ref_moved_since_pr_snapshot", "head_behind_live_base",
            ))
            expected_level = "high" if high else ("medium" if risks else "low")
            require(pr.get("risk_level") == expected_level and pr.get("recommended_action"),
                    f"risk classification mismatch: {key}")
            all_prs.append(pr)

    expected = {
        "open_prs": len(all_prs),
        "stacked_prs": sum("stacked_on_open_pr" in p["risks"] for p in all_prs),
        "not_mergeable": sum("not_mergeable" in p["risks"] for p in all_prs),
        "ci_failures": sum("latest_ci_failure" in p["risks"] for p in all_prs),
        "no_ci": sum("no_ci_observed_for_head" in p["risks"] for p in all_prs),
        "moved_bases": sum("base_ref_moved_since_pr_snapshot" in p["risks"] for p in all_prs),
        "behind_live_base": sum("head_behind_live_base" in p["risks"] for p in all_prs),
    }
    require(matrix.get("summary") == expected,
            f"summary mismatch: {matrix.get('summary')!r} != {expected!r}")
    return expected


def main():
    try:
        result = validate(json.loads(MATRIX.read_text(encoding="utf-8")))
    except (OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
        sys.exit(f"TRIAD_PR_MATRIX_FAILED: {exc}")
    print("TRIAD_PR_MATRIX_OK: "
          f"{result['open_prs']} open, {result['stacked_prs']} stacked, "
          f"{result['not_mergeable']} not mergeable, {result['moved_bases']} moved bases")


if __name__ == "__main__":
    main()

