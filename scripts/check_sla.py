#!/usr/bin/env python3
"""Check a JMeter results file (.jtl, CSV) against the project's performance goals.

Goals (from the test plan):
  - 95th percentile of every business transaction under 2 seconds
  - at most 1% of HTTP requests fail
  - throughput of 500 HTTP requests per second (reported, not enforced:
    it depends on how many users the profile runs)

Prints a Markdown summary (also suitable for the GitHub Actions job summary)
and exits with 1 if an enforced goal is missed, unless --report-only is given.
"""
import argparse
import csv
import math
import sys
from collections import defaultdict

RESPONSE_TIME_GOAL_MS = 2000
ERROR_RATE_GOAL_PCT = 1.0
THROUGHPUT_GOAL_RPS = 500
TRANSACTION_MARKER = "Number of samples in transaction"


def percentile(values, pct):
    ordered = sorted(values)
    rank = max(1, math.ceil(pct / 100 * len(ordered)))
    return ordered[rank - 1]


def load(path):
    transactions = defaultdict(list)
    requests = []
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            sample = {
                "ts": int(row["timeStamp"]),
                "elapsed": int(row["elapsed"]),
                "ok": row["success"] == "true",
                "label": row["label"],
            }
            if row.get("responseMessage", "").startswith(TRANSACTION_MARKER):
                transactions[sample["label"]].append(sample)
            else:
                requests.append(sample)
    return transactions, requests


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("jtl", help="JMeter CSV results file")
    parser.add_argument("--profile", default="", help="profile name shown in the heading")
    parser.add_argument("--report-only", action="store_true", help="never exit with an error")
    args = parser.parse_args()

    transactions, requests = load(args.jtl)
    if not requests:
        print(f"No samples found in {args.jtl}", file=sys.stderr)
        return 1

    start = min(s["ts"] for s in requests)
    end = max(s["ts"] + s["elapsed"] for s in requests)
    duration_s = max((end - start) / 1000, 1)
    errors = sum(not s["ok"] for s in requests)
    error_pct = errors / len(requests) * 100
    throughput = len(requests) / duration_s

    failed = []
    out = [f"## Performance goals: {args.profile or args.jtl}", ""]
    out += ["| Transaction | Samples | Avg (ms) | p90 (ms) | p95 (ms) | Max (ms) | Errors | p95 < 2 s |",
            "|---|---:|---:|---:|---:|---:|---:|:---:|"]
    for label in sorted(transactions):
        samples = transactions[label]
        times = [s["elapsed"] for s in samples]
        p95 = percentile(times, 95)
        tx_errors = sum(not s["ok"] for s in samples)
        ok = p95 < RESPONSE_TIME_GOAL_MS
        if not ok:
            failed.append(f"{label} p95 {p95} ms")
        out.append(f"| {label} | {len(samples)} | {sum(times) / len(times):.0f} | "
                   f"{percentile(times, 90)} | {p95} | {max(times)} | {tx_errors} | "
                   f"{'PASS' if ok else 'FAIL'} |")

    error_ok = error_pct <= ERROR_RATE_GOAL_PCT
    if not error_ok:
        failed.append(f"error rate {error_pct:.2f}%")
    out += ["", "| Goal | Target | Measured | Result |", "|---|---|---|:---:|",
            f"| Error rate (HTTP requests) | ≤ {ERROR_RATE_GOAL_PCT:g}% | {error_pct:.2f}% "
            f"({errors} of {len(requests)}) | {'PASS' if error_ok else 'FAIL'} |",
            f"| Throughput (HTTP requests) | {THROUGHPUT_GOAL_RPS} req/s | {throughput:.1f} req/s "
            f"| {'MET' if throughput >= THROUGHPUT_GOAL_RPS else 'NOT MET'} (info) |",
            "", f"Run length: {duration_s:.0f} s."]
    print("\n".join(out))

    if failed:
        print(f"\nGoals missed: {'; '.join(failed)}", file=sys.stderr)
        return 0 if args.report_only else 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
