"""Independent validator for results/eval-file, written from PROTOCOL.md and the raw run outputs only.

Usage: python validate/validate_eval.py [run_dir] [out_json]
Defaults: results/eval-file and results/eval-file-validation.json. Does not import any package module.
"""
import copy
import glob
import gzip
import hashlib
import json
import math
import os
import sys

import numpy as np

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROBLEMS = os.path.join(PKG, "private", "bnc2d", "problems")
# Development slice and cohort rule as written in PROTOCOL.md, "Evaluation cohort".
DEV = {"Win95pts-AppOK.json", "Win95pts-CblPrtHrdwrOK.json", "Win95pts-DataFile.json",
       "cpcs54-var_0.json", "cpcs54-var_1.json"}


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def load(run_dir):
    d = {"summaries": {}, "masks": {}, "receipts": {}, "problems": {}}
    for p in sorted(glob.glob(os.path.join(run_dir, "out", "*.json"))):
        name = os.path.basename(p)[:-5]
        d["summaries"][name] = json.load(open(p))
        d["masks"][name] = int(np.load(p[:-5] + ".npy").sum()), int(np.load(p[:-5] + ".npy").size)
    for p in sorted(glob.glob(os.path.join(run_dir, "receipts", "*.json.gz"))):
        d["receipts"][os.path.basename(p)[:-3]] = json.loads(gzip.open(p).read())
    d["progress"] = [json.loads(x) for x in open(os.path.join(run_dir, "progress.jsonl"))]
    d["check"] = [json.loads(x) for x in open(os.path.join(run_dir, "check.jsonl")) if '"decide"' in x]
    for n in os.listdir(PROBLEMS):
        if n.endswith(".json"):
            d["problems"][n] = json.load(open(os.path.join(PROBLEMS, n)))
    ap = os.path.join(run_dir, "analysis.json")
    d["analysis"] = json.load(open(ap)) if os.path.exists(ap) else None
    return d


def sign_p(k, n):
    return sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n


def released_ok(row, prob):
    rel = prob.get("n_pos")
    if rel is None:
        return True
    if rel < 1:
        return abs(rel * row["instances"] - row["n_pos_exact"]) < 0.5
    return rel == row["n_pos_exact"]


def recompute(d):
    checks = []

    def ok(name, cond, detail=""):
        checks.append({"name": name, "ok": bool(cond), "detail": detail})

    cohort = sorted(n for n in d["problems"] if n.startswith(("Win95pts-", "cpcs54-")) and n not in DEV)
    ok("cohort is 40 problems, 30 win95pts and 10 cpcs54",
       len(cohort) == 40 and sum(c.startswith("Win95pts") for c in cohort) == 30, f"{len(cohort)}")
    prog = [r["problem"] for r in d["progress"]]
    ok("progress lists exactly the cohort in order", prog == cohort, f"{len(prog)} rows")
    ok("every run returned 0 without timeout",
       all(r["returncode"] == 0 and not r["timed_out"] for r in d["progress"]))
    ok("one receipt per cohort problem", sorted(k[:-5] + ".json" for k in d["receipts"]) == cohort,
       f"{len(d['receipts'])} receipts")
    bad_hash = [k for k, r in d["receipts"].items()
                if list(r["input_sha256"].values()) != [sha(os.path.join(PROBLEMS, k[:-5] + ".json"))]]
    ok("receipt input hashes match the problem files", not bad_hash, str(bad_hash))

    expected = {c[:-5] + f"-file-decide{a}" for c in cohort for a in ("on", "off")}
    ok("summaries are exactly cohort x {on, off}", set(d["summaries"]) == expected, f"{len(d['summaries'])}")

    stdout_rows = {}
    for k, r in d["receipts"].items():
        rows = [json.loads(x) for x in r["stdout"].splitlines() if x.startswith("{")]
        ok(f"receipt {k} printed on then off", [x.get("decide") for x in rows] == ["on", "off"])
        for x in rows:
            stdout_rows[x["problem"][:-5] + f"-file-decide{x['decide']}"] = x
    mism = [n for n, s in d["summaries"].items() if stdout_rows.get(n) != s]
    ok("every summary equals the receipt stdout record", not mism, str(mism[:5]))

    ident = []
    for n, s in d["summaries"].items():
        prob = d["problems"].get(s["problem"], {})
        arm = n.rsplit("decide", 1)[1]
        if (s["problem"][:-5] + f"-file-decide{arm}" != n or s["decide"] != arm or s["threshold_mode"] != "file"
                or s["threshold"] != prob.get("threshold") or s["y"] != prob.get("y")
                or s["feature_order"] != sorted(prob.get("features", []))):
            ident.append(n)
        m, size = d["masks"][n]
        if m != s["n_models"] or size != 2 ** s["n_features"]:
            ident.append(n + " mask")
    ok("summary identity: name, arm, threshold, target, features, mask sum and size", not ident, str(ident[:5]))

    chk = {(r["problem"], r["decide"]): r for r in d["check"]}
    ok("check rows are exactly cohort x {on, off}", set(chk) == {(c, a) for c in cohort for a in ("on", "off")},
       f"{len(d['check'])} rows")
    inconsistent = []
    for (p, a), r in chk.items():
        s = d["summaries"].get(p[:-5] + f"-file-decide{a}")
        if s is None:
            continue
        neg_exact = r["instances"] - r["n_pos_exact"]
        if r["instances"] != 2 ** s["n_features"] or abs(s["n_models"] - neg_exact) > r["disagreements"]:
            inconsistent.append((p, a))
        if r["disagreements"] == 0 and s["n_models"] != neg_exact:
            inconsistent.append((p, a, "zero"))
    ok("circuit model count consistent with exact negatives and disagreement count", not inconsistent,
       str(inconsistent[:5]))
    rel_bad = [p for (p, a), r in chk.items() if not released_ok(r, d["problems"][p])]
    ok("released n_pos matches exact count", not rel_bad, f"{80 - len(rel_bad)} of 80 rows match")

    excluded = sorted({p for (p, a), r in chk.items() if r["disagreements"] > 0})
    units = [c for c in cohort if c not in excluded]
    on = {c: d["summaries"][c[:-5] + "-file-decideon"] for c in units}
    off = {c: d["summaries"][c[:-5] + "-file-decideoff"] for c in units}
    fewer = sum(on[c]["recursive_calls"] < off[c]["recursive_calls"] for c in units)
    more = sum(on[c]["recursive_calls"] > off[c]["recursive_calls"] for c in units)
    disc = fewer + more
    p = sign_p(fewer, disc) if disc else 1.0
    logs = np.array([math.log(off[c]["recursive_calls"] / on[c]["recursive_calls"]) for c in units])
    gm = float(np.exp(logs.mean()))
    rng = np.random.default_rng(0)
    boots = np.exp(logs[rng.integers(0, len(logs), size=(10000, len(logs)))].mean(axis=1))
    ci = [float(np.percentile(boots, 2.5)), float(np.percentile(boots, 97.5))]
    if len(units) < 36 or disc < 20:
        verdict = "inconclusive"
    elif p < 0.05 and ci[0] > 1:
        verdict = "supported"
    elif 0.95 <= ci[0] and ci[1] <= 1.05:
        verdict = "tie"
    elif ci[1] < 1:
        verdict = "reversed"
    else:
        verdict = "inconclusive"
    same = sum(on[c]["n_nodes"] == off[c]["n_nodes"] and on[c]["n_models"] == off[c]["n_models"] for c in units)
    omega = {net: float(np.mean([on[c]["ft_width"] for c in units if c.startswith(net)]))
             for net in ("Win95pts", "cpcs54")}
    rec = {"units": len(units), "excluded_for_disagreement": excluded, "fewer_calls_with_decide": fewer,
           "discordant": disc, "sign_test_p_one_sided": p, "geo_mean_ratio_off_over_on": gm, "ratio_ci95": ci,
           "verdict": verdict, "mechanism_same_output_units": same, "omega_T_mean": omega,
           "model_count_same_units": sum(on[c]["n_models"] == off[c]["n_models"] for c in units)}

    a = d["analysis"]
    if a is not None:
        for key in ("units", "excluded_for_disagreement", "fewer_calls_with_decide", "discordant", "verdict",
                    "mechanism_same_output_units"):
            ok(f"analysis.{key} recomputed", a.get(key) == rec[key], f"{a.get(key)} vs {rec[key]}")
        ok("analysis p recomputed", math.isclose(a["sign_test_p_one_sided"], p, rel_tol=1e-9))
        ok("analysis geometric mean recomputed", math.isclose(a["geo_mean_ratio_off_over_on"], gm, rel_tol=1e-9))
        ok("analysis bootstrap interval within 2 percent", all(
            math.isclose(x, y, rel_tol=0.02) for x, y in zip(a["ratio_ci95"], ci)), f"{a['ratio_ci95']} vs {ci}")
        ok("analysis omega_T means recomputed", all(
            math.isclose(a["omega_T_mean"][k], omega[k], rel_tol=1e-9) for k in omega))
    return checks, rec


def corruptions(d):
    """Each mutation must make at least one check fail."""
    out = []

    def test(name, fn):
        c = copy.deepcopy(d)
        fn(c)
        checks, _ = recompute(c)
        out.append({"name": name, "rejected": not all(x["ok"] for x in checks)})

    names = sorted(d["summaries"])
    a, b = names[0], names[2]

    def reorder(c):
        c["summaries"][a]["recursive_calls"], c["summaries"][b]["recursive_calls"] = (
            c["summaries"][b]["recursive_calls"], c["summaries"][a]["recursive_calls"])

    def score(c):
        c["summaries"][a]["recursive_calls"] += 1

    def score_both(c):
        c["summaries"][a]["recursive_calls"] = 1
        for r in c["receipts"].values():
            r["stdout"] = r["stdout"].replace(f'"recursive_calls": {d["summaries"][a]["recursive_calls"]}}}',
                                              '"recursive_calls": 1}')

    def membership_drop(c):
        c["progress"].pop(0)

    def membership_add(c):
        c["progress"].append({"problem": "Win95pts-AppOK.json", "returncode": 0, "timed_out": False, "seconds": 1})

    def label_flip(c):
        on_k, off_k = a.replace("decideoff", "decideon"), a.replace("decideon", "decideoff")
        c["summaries"][on_k], c["summaries"][off_k] = c["summaries"][off_k], c["summaries"][on_k]

    def check_flip(c):
        c["check"][0]["disagreements"] = 0 if c["check"][0]["disagreements"] else 5

    def analysis_change(c):
        c["analysis"]["fewer_calls_with_decide"] += 1

    def progress_order(c):
        c["progress"][0], c["progress"][1] = c["progress"][1], c["progress"][0]

    for n, f in [("swap call counts between two summaries (reorder)", reorder),
                 ("change one call count (score change)", score),
                 ("change one call count in summary and receipt", score_both),
                 ("drop a cohort problem (membership change)", membership_drop),
                 ("add a development-slice problem (membership change)", membership_add),
                 ("swap decide on and off records (label flip)", label_flip),
                 ("flip a disagreement count in check.jsonl", check_flip),
                 ("edit the reported count in analysis.json", analysis_change),
                 ("reorder progress rows", progress_order)]:
        test(n, f)
    return out


def main(run_rel="results/eval-file", out_rel="results/eval-file-validation.json"):
    run_dir = os.path.join(PKG, run_rel)
    d = load(run_dir)
    checks, rec = recompute(d)
    corr = corruptions(d)
    inputs = {os.path.relpath(p, PKG): sha(p) for p in
              [os.path.join(run_dir, f) for f in ("analysis.json", "check.jsonl", "progress.jsonl")]
              if os.path.exists(p)}
    result = {"validator": "validate/validate_eval.py", "label": "separately implemented local validation",
              "inputs": inputs, "passed": all(c["ok"] for c in checks) and all(t["rejected"] for t in corr),
              "checks": checks, "corruption_tests": corr,
              "recomputed": {"primary_endpoint": rec["fewer_calls_with_decide"], **rec}}
    with open(os.path.join(PKG, out_rel), "x") as f:
        json.dump(result, f, indent=1)
        f.write("\n")
    print(json.dumps({"passed": result["passed"], "failed": [c for c in checks if not c["ok"]],
                      "not_rejected": [t["name"] for t in corr if not t["rejected"]]}, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:3])
