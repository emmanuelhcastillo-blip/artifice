#!/usr/bin/env python3
"""Validate the TRÍADA INFINITY backlog and print work eligible to start."""

import argparse
import json
from graphlib import CycleError, TopologicalSorter
from pathlib import Path

PLAN = Path(__file__).resolve().parents[1] / "planning" / "triad-infinity.json"


def load_plan(path):
    plan = json.loads(path.read_text(encoding="utf-8"))
    if plan["version"] != 1:
        raise ValueError("Unsupported plan version")
    milestones = plan["milestones"]
    by_id = {milestone["id"]: milestone for milestone in milestones}
    if len(by_id) != len(milestones):
        raise ValueError("Milestone IDs must be unique")

    tasks = set()
    dependencies = {}
    for mid, milestone in by_id.items():
        if milestone["priority"] not in range(4) or not milestone["gate"]:
            raise ValueError(f"{mid} needs a priority from P0 to P3 and an acceptance criterion")
        dependencies[mid] = set(milestone["requires"])
        unknown = dependencies[mid] - by_id.keys()
        if unknown:
            raise ValueError(f"{mid} requires unknown milestones: {', '.join(sorted(unknown))}")
        if not milestone["tasks"]:
            raise ValueError(f"{mid} has no tasks")
        for task in milestone["tasks"]:
            tid, status = task["id"], task["status"]
            if tid in tasks or not tid.startswith(mid + "-"):
                raise ValueError(f"Duplicate or misplaced task {tid}")
            tasks.add(tid)
            if status not in {"pending", "in_progress", "blocked", "verified"}:
                raise ValueError(f"{tid} has invalid status: {status}")
            if status == "blocked" and not task.get("blocker"):
                raise ValueError(f"{tid} needs a reason to be blocked")
            if status == "verified" and not task.get("evidence"):
                raise ValueError(f"{tid} needs evidence")

    list(TopologicalSorter(dependencies).static_order())
    return milestones


def eligible(milestones):
    complete = {
        milestone["id"] for milestone in milestones
        if milestone.get("gate_evidence") and
        all(task["status"] == "verified" for task in milestone["tasks"])
    }
    return (
        (milestone, task)
        for milestone in sorted(milestones, key=lambda item: item["priority"])
        if complete.issuperset(milestone["requires"])
        for task in milestone["tasks"] if task["status"] == "pending"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--validate", action="store_true")
    parser.add_argument("--plan", type=Path, default=PLAN)
    parser.add_argument("--owner", choices=["ARTÍFICE", "PRISM", "MYTHOS", "NEXUS"])
    args = parser.parse_args()
    if args.limit < 1:
        parser.error("--limit must be positive")
    try:
        milestones = load_plan(args.plan)
    except (OSError, KeyError, TypeError, ValueError, CycleError) as exc:
        parser.exit(1, f"Plan inválido. {exc}\n")
    if args.validate:
        print(f"{len(milestones)} hitos, {sum(len(m['tasks']) for m in milestones)} tareas válidas")
        return
    candidates = [
        (milestone, task) for milestone, task in eligible(milestones)
        if args.owner is None or args.owner == milestone["owner"]
    ]
    if not candidates:
        print("No hay tareas pendientes elegibles. Revisa bloqueos y evidencia de hitos.")
        return
    for milestone, task in candidates[:args.limit]:
        print(f"P{milestone['priority']} {milestone['owner']} {task['id']}  {task['title']}")


if __name__ == "__main__":
    main()
