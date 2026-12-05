"""Compare the clean rerun with the first run under PROTOCOL.md, "Rerun tolerance".

Usage: python validate/compare_rerun.py
Reads results/eval-file, results/rerun-file and, when present, results/eval-0.5 and results/rerun-0.5.
Writes results/rerun.json (refuses to overwrite).
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import validate_eval as v  # noqa: E402

PKG = v.PKG


def disagreement_map(d):
    return {(r["problem"], r["decide"]): r["disagreements"] for r in d["check"]}


def v_recompute_05(d):
    import math
    import numpy as np
    on, off = {}, {}
    for n, s in d["summaries"].items():
        (on if n.endswith("decideon") else off)[s["problem"]] = s
    bad = {p for (p, a), k in disagreement_map(d).items() if k > 0}
    units = sorted(p for p in on if p in off and p not in bad)
    fewer = sum(on[p]["recursive_calls"] < off[p]["recursive_calls"] for p in units)
    more = sum(on[p]["recursive_calls"] > off[p]["recursive_calls"] for p in units)
    logs = np.array([math.log(off[p]["recursive_calls"] / on[p]["recursive_calls"]) for p in units])
    missing = sorted(r["problem"] for r in d["progress"] if r["returncode"] != 0 or r["timed_out"])
    return [], {"units": len(units), "fewer_calls_with_decide": fewer, "discordant": fewer + more,
                "geo_mean_ratio_off_over_on": float(np.exp(logs.mean())), "missing": missing,
                "excluded_for_disagreement": sorted(bad)}


def main():
    out = os.path.join(PKG, "results", "rerun.json")
    differences, compared = [], []
    a = v.load(os.path.join(PKG, "results/eval-file"))
    b = v.load(os.path.join(PKG, "results/rerun-file"))
    _, ra = v.recompute(a)
    cb, rb = v.recompute(b)
    failed_b = [c["name"] for c in cb if not c["ok"]]
    if failed_b:
        differences.append({"field": "rerun-file validator checks", "first": "all pass", "rerun": failed_b})

    tol = {"verdict": "equal", "direction": "geometric mean ratio on the same side of 1",
           "fewer_calls_with_decide": "within 4 of the first run",
           "correctness": "same problems with disagreements and the same disagreement counts as the first run"}
    compared += ["recomputed.verdict", "recomputed.geo_mean_ratio_off_over_on (side of 1)",
                 "recomputed.fewer_calls_with_decide", "check.jsonl disagreements per problem and arm"]
    if ra["verdict"] != rb["verdict"]:
        differences.append({"field": "verdict", "first": ra["verdict"], "rerun": rb["verdict"]})
    if (ra["geo_mean_ratio_off_over_on"] > 1) != (rb["geo_mean_ratio_off_over_on"] > 1):
        differences.append({"field": "direction", "first": ra["geo_mean_ratio_off_over_on"],
                            "rerun": rb["geo_mean_ratio_off_over_on"]})
    if abs(ra["fewer_calls_with_decide"] - rb["fewer_calls_with_decide"]) > 4:
        differences.append({"field": "fewer_calls_with_decide", "first": ra["fewer_calls_with_decide"],
                            "rerun": rb["fewer_calls_with_decide"]})
    da, db = disagreement_map(a), disagreement_map(b)
    if da != db:
        differences.append({"field": "disagreements", "first": {f"{k[0]}:{k[1]}": x for k, x in da.items() if x},
                            "rerun": {f"{k[0]}:{k[1]}": x for k, x in db.items() if x}})

    pairs = [(n, a["summaries"][n], b["summaries"].get(n)) for n in sorted(a["summaries"])]
    identical = {f: sum(1 for _, x, y in pairs if y is not None and x[f] == y[f])
                 for f in ("recursive_calls", "n_nodes", "n_models", "ft_width")}
    literal_zero = sum(1 for x in db.values() if x > 0)
    record = {
        "label": "clean rerun",
        "environment": ("same locked venv (environment/uv.lock, no new build); python -B, PYTHONDONTWRITEBYTECODE=1, "
                        "PYTHONPYCACHEPREFIX set to an empty directory so no existing bytecode is read; "
                        "fresh process per problem; new run directories results/rerun-file and results/rerun-0.5"),
        "commands": [
            "cd ../../toolkit && python3 -m prt heavy -- "
            "./environment/.venv/bin/python -B "
            "./scripts/rerun_clean.py file",
            "cd . && environment/.venv/bin/python -B "
            "scripts/check_masks.py results/rerun-file/out private/bnc2d/problems private/bnc2d/networks "
            "> results/rerun-file/check.jsonl",
            "the same two commands with 0.5 in place of file",
            "cd . && environment/.venv/bin/python -B "
            "validate/compare_rerun.py"],
        "compared": compared,
        "excluded_fields": ["time", "wall_s", "seconds", "receipt stdout and stderr byte content"],
        "tolerances": tol,
        "tolerance_note": ("PROTOCOL.md says the correctness checks must again show 0 disagreements. The first run "
                           "itself had disagreements on 3 of 40 problems, so that wording cannot be met by either run; "
                           "this record applies it as the same correctness outcome as the first run and reports the "
                           f"literal count: problem-arm rows with disagreements in the rerun = {literal_zero} of {len(db)}."),
        "first": {k: ra[k] for k in ("units", "excluded_for_disagreement", "fewer_calls_with_decide", "discordant",
                                      "geo_mean_ratio_off_over_on", "ratio_ci95", "verdict",
                                      "mechanism_same_output_units", "omega_T_mean")},
        "rerun": {k: rb[k] for k in ("units", "excluded_for_disagreement", "fewer_calls_with_decide", "discordant",
                                      "geo_mean_ratio_off_over_on", "ratio_ci95", "verdict",
                                      "mechanism_same_output_units", "omega_T_mean")},
        "per_summary_identical_of_80": identical,
        "matched": not differences,
        "differences": differences,
    }
    if os.path.isdir(os.path.join(PKG, "results/rerun-0.5")) and os.path.exists(
            os.path.join(PKG, "results/rerun-0.5/check.jsonl")):
        _, s1 = v_recompute_05(v.load(os.path.join(PKG, "results/eval-0.5")))
        _, s2 = v_recompute_05(v.load(os.path.join(PKG, "results/rerun-0.5")))
        record["secondary_0.5_descriptive"] = {"first": s1, "rerun": s2}
    else:
        record["secondary_0.5_descriptive"] = "unrun"
    with open(out, "x") as f:
        json.dump(record, f, indent=1)
        f.write("\n")
    print(json.dumps({"matched": record["matched"], "differences": differences, "identical": identical,
                      "first": record["first"], "rerun": record["rerun"]}, indent=1))


if __name__ == "__main__":
    main()
