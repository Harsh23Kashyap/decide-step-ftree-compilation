"""Compare compiled-circuit model masks in a run directory with exact classification.

Usage: python scripts/check_masks.py <run_dir> <problems_dir> <networks_dir>
Prints one JSON line per summary file and a final totals line.
"""
import glob
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import bnc_exact  # noqa: E402


def released_matches(r):
    """cpcs54 files store n_pos as a fraction of instances, win95pts files as a count."""
    rel = r["n_pos_released"]
    if rel is None:
        return True
    if rel < 1:
        return abs(rel * r["instances"] - r["n_pos_exact"]) < 0.5
    return rel == r["n_pos_exact"]


def check(run_dir, problems_dir, networks_dir):
    rows = []
    for path in sorted(glob.glob(os.path.join(run_dir, "*.json"))):
        s = json.load(open(path))
        prob = json.load(open(os.path.join(problems_dir, s["problem"])))
        states, cpts = bnc_exact.read_hugin(os.path.join(networks_dir, prob["network_name"]))
        neg, _, _ = bnc_exact.negative_mask(states, cpts, prob["y"], prob["features"], s["threshold"])
        mask = np.load(path[:-5] + ".npy")
        assert s["feature_order"] == sorted(prob["features"])
        row = {"problem": s["problem"], "threshold": s["threshold"], "decide": s.get("decide"),
               "instances": int(neg.size), "disagreements": int((mask != neg).sum()),
               "n_pos_exact": int(neg.size - neg.sum()),
               "n_pos_released": prob["n_pos"] if s["threshold_mode"] == "file" else None}
        rows.append(row)
    return rows


if __name__ == "__main__":
    rows = check(*sys.argv[1:4])
    for r in rows:
        print(json.dumps(r))
    print(json.dumps({"problems": len(rows), "with_disagreement": sum(r["disagreements"] > 0 for r in rows),
                      "n_pos_mismatch": sum(not released_matches(r) for r in rows)}))
