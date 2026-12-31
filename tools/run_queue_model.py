#!/usr/bin/env python3
"""Small model of a shared Terraform run queue. Every number in it is invented.

One working day of 8 hours, 20 workers, 80 workspaces. Plan-only runs need a
worker. Runs that can apply also need their workspace to be free, so two of
them in one workspace never overlap. An apply run holds its worker while it runs.

    python3 run_queue_model.py
"""
import heapq
import random
import statistics as st

DAY = 8 * 60          # minutes
WORKERS = 20
WORKSPACES = 80
BASE_PLANS, BASE_APPLIES = 1100, 300
URGENT = 12           # production fixes a day


def workload(rng, factor, needless):
    """`needless` is the share of plans that nobody will read: superseded
    commits and changes to files the workspace doesn't use."""
    jobs = []
    for kind, n in (("plan", int(BASE_PLANS * factor)), ("apply", int(BASE_APPLIES * factor))):
        for _ in range(n):
            if kind == "plan" and rng.random() < needless:
                continue
            # Work bunches in the middle of the day. One workspace in ten is busy.
            t = rng.triangular(0, DAY, DAY / 2)
            ws = rng.randrange(8) if rng.random() < 0.35 else rng.randrange(WORKSPACES)
            jobs.append((t, kind, ws, rng.uniform(2, 8), False))
    for _ in range(URGENT):
        jobs.append((rng.triangular(0, DAY, DAY / 2), "apply", rng.randrange(8, WORKSPACES), rng.uniform(2, 8), True))
    return sorted(jobs)


def simulate(jobs, workers, lane):
    """First come, first served. With `lane`, urgent runs go to the front."""
    waiting, running, busy_ws = [], [], set()
    now, i, waits, urgent = 0.0, 0, [], []
    while i < len(jobs) or waiting or running:
        times = []
        if i < len(jobs):
            times.append(jobs[i][0])
        if running:
            times.append(running[0][0])
        now = max(now, min(times))
        while running and running[0][0] <= now:
            _, ws = heapq.heappop(running)
            busy_ws.discard(ws)
        while i < len(jobs) and jobs[i][0] <= now:
            waiting.append(jobs[i])
            i += 1
        if lane:
            waiting.sort(key=lambda j: (not j[4], j[0]))
        held = []
        for n, job in enumerate(waiting):
            if len(running) >= workers:
                held += waiting[n:]
                break
            t, kind, ws, length, is_urgent = job
            if kind == "apply" and ws in busy_ws:
                held.append(job)
                continue
            if kind == "apply":
                busy_ws.add(ws)
            heapq.heappush(running, (now + length, ws if kind == "apply" else -1))
            (urgent if is_urgent else waits).append(now - t)
        waiting = held
    return waits, urgent


CASES = [
    ("Before: normal volume", 1, 0.0, WORKERS, False),
    ("Three times the volume", 3, 0.0, WORKERS, False),
    ("... with double the workers", 3, 0.0, WORKERS * 2, False),
    ("... with an urgent lane only", 3, 0.0, WORKERS, True),
    ("... without the needless plans", 3, 0.5, WORKERS, False),
    ("... all three together", 3, 0.5, WORKERS * 2, True),
]

if __name__ == "__main__":
    print(f"{'case':32}{'typical wait':>14}{'worst 1 in 20':>15}{'urgent fix':>12}")
    for name, factor, needless, workers, lane in CASES:
        waits, urgent = [], []
        for seed in range(20):
            w, u = simulate(workload(random.Random(seed), factor, needless), workers, lane)
            waits += w
            urgent += u
        print(f"{name:32}{st.median(waits):>10.0f} min{st.quantiles(waits, n=20)[-1]:>11.0f} min{st.median(urgent):>8.0f} min")
