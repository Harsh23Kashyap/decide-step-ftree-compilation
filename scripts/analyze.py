"""Primary and secondary analysis for one evaluation run directory.

Usage: python scripts/analyze.py <run_dir>   (writes <run_dir>/analysis.json, refuses to overwrite)
Problems listed with disagreements in <run_dir>/check.jsonl are excluded from the primary test.
"""
import glob
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, "../../toolkit")
from prt import integrity  # noqa: E402

TIE_LOW, TIE_HIGH = 0.95, 1.05
COHORT_SIZE = 40
MAX_MISSING = 4
DISCORDANT_FLOOR = 20


def sign_test_one_sided(k, n):
    return sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n if n else 1.0


def pairs(out_dir):
    by = {}
    for path in glob.glob(os.path.join(out_dir, "*.json")):
        s = json.load(open(path))
        by.setdefault(s["problem"], {})[s["decide"]] = s
    return {p: d for p, d in sorted(by.items()) if set(d) == {"on", "off"}}


def analyze(out_dir, seed=0, n_boot=10000, check_rows=(), cohort_size=COHORT_SIZE):
    excluded = sorted({r["problem"] for r in check_rows if r["disagreements"] > 0})
    pr = {p: d for p, d in pairs(out_dir).items() if p not in excluded}
    on = np.array([pr[p]["on"]["recursive_calls"] for p in pr], dtype=float)
    off = np.array([pr[p]["off"]["recursive_calls"] for p in pr], dtype=float)
    n = len(pr)
    fewer = int((on < off).sum())
    discordant = int((on != off).sum())
    log_ratio = np.log(off / on)
    rng = np.random.default_rng(seed)
    boot = np.exp(rng.choice(log_ratio, size=(n_boot, n)).mean(axis=1)) if n else np.array([np.nan])
    gm = float(np.exp(log_ratio.mean())) if n else float("nan")
    lo, hi = (float(x) for x in np.percentile(boot, [2.5, 97.5]))
    p = sign_test_one_sided(fewer, discordant)
    if n == 0 or discordant < DISCORDANT_FLOOR or cohort_size - n > MAX_MISSING:
        verdict = "inconclusive"
    elif TIE_LOW <= lo and hi <= TIE_HIGH:
        verdict = "tie"
    elif p < 0.05 and lo > 1:
        verdict = "supported"
    elif hi < 1:
        verdict = "reversed"
    else:
        verdict = "inconclusive"
    same_output = sum(pr[q]["on"]["n_nodes"] == pr[q]["off"]["n_nodes"] and
                      pr[q]["on"]["n_models"] == pr[q]["off"]["n_models"] for q in pr)
    return {"units": n, "excluded_for_disagreement": excluded, "fewer_calls_with_decide": fewer,
            "discordant": discordant, "sign_test_p_one_sided": p,
            "geo_mean_ratio_off_over_on": gm, "ratio_ci95": [lo, hi], "verdict": verdict,
            "mechanism_same_output_units": same_output,
            "omega_T_mean": {net: float(np.mean([pr[q]["on"]["ft_width"] for q in pr if q.startswith(net)]))
                             for net in ("Win95pts", "cpcs54") if any(q.startswith(net) for q in pr)}}


if __name__ == "__main__":
    run_dir = sys.argv[1]
    check_path = os.path.join(run_dir, "check.jsonl")
    rows = []
    if os.path.exists(check_path):
        rows = [r for r in map(json.loads, filter(str.strip, open(check_path))) if "disagreements" in r]
    result = analyze(os.path.join(run_dir, "out"), check_rows=rows)
    with integrity.open_new(os.path.join(run_dir, "analysis.json")) as f:
        json.dump(result, f, indent=1)
    print(json.dumps(result, indent=1))
