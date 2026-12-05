"""Check an exported problem record against the site's data.json.

Usage: python3 website/tools/check_export.py <export.json> [data.json]
Exit 0 only when the provenance matches the data file and every exported value equals the saved case.
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FIELDS = ("calls_on", "calls_off", "nodes_on", "nodes_off", "models_on", "models_off",
          "omega_t", "disagree_on", "disagree_off", "excluded", "threshold", "features", "instances", "source")


def main():
    exp = json.load(open(sys.argv[1]))
    data_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "dist", "data.json")
    data = json.load(open(data_path))
    problems = []
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data.json body does not match its own data_sha256")
    if exp.get("schema") != 1:
        problems.append("schema is not 1")
    if exp.get("data_sha256") != data["data_sha256"]:
        problems.append("data_sha256 differs from data.json")
    if exp.get("package_version") != data["package_version"]:
        problems.append("package_version differs")
    known = {c["id"] for c in data["claims"]}
    if not exp.get("claim_ids") or not set(exp["claim_ids"]) <= known:
        problems.append("claim_ids missing or unknown")
    by_name = {c["problem"]: c for c in data["cases"]}
    records = exp.get("problems", [])
    if not 1 <= len(records) <= 2:
        problems.append("expected one or two problem records")
    for rec in records:
        saved = by_name.get(rec.get("problem"))
        if not saved:
            problems.append(f"unknown problem {rec.get('problem')}")
            continue
        for f in FIELDS:
            if rec.get(f) != saved[f]:
                problems.append(f"{rec['problem']}: {f} is {rec.get(f)!r}, saved {saved[f]!r}")
        ratio = saved["calls_off"] / saved["calls_on"]
        if abs(rec.get("ratio_off_over_on", -1) - round(ratio, 2)) > 1e-9:
            problems.append(f"{rec['problem']}: ratio does not equal calls_off / calls_on")
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS", f"({len(records)} problem records)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
