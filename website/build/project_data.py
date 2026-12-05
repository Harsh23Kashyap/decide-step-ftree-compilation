"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")
RUN = os.path.join(PKG, "results", "eval-file")


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def cases():
    checks = {}
    for line in open(os.path.join(RUN, "check.jsonl")):
        if line.strip():
            r = json.loads(line)
            if "problem" not in r:
                continue
            checks[(r["problem"], r["decide"])] = r
    excluded = set(json.load(open(os.path.join(RUN, "analysis.json")))["excluded_for_disagreement"])
    rows = []
    for name in sorted(os.listdir(os.path.join(RUN, "out"))):
        if not name.endswith("-decideon.json"):
            continue
        on = json.load(open(os.path.join(RUN, "out", name)))
        off = json.load(open(os.path.join(RUN, "out", name.replace("-decideon.json", "-decideoff.json"))))
        assert on["problem"] == off["problem"]
        problem = on["problem"]
        rows.append({
            "problem": problem.removesuffix(".json"),
            "network": "win95pts" if problem.startswith("Win95pts") else "cpcs54",
            "target": on["y"],
            "threshold": on["threshold"],
            "features": on["n_features"],
            "instances": checks[(problem, "on")]["instances"],
            "calls_on": on["recursive_calls"],
            "calls_off": off["recursive_calls"],
            "nodes_on": on["n_nodes"],
            "nodes_off": off["n_nodes"],
            "models_on": on["n_models"],
            "models_off": off["n_models"],
            "omega_t": on["ft_width"],
            "disagree_on": checks[(problem, "on")]["disagreements"],
            "disagree_off": checks[(problem, "off")]["disagreements"],
            "excluded": problem in excluded,
            "source": f"results/eval-file/out/{name}",
        })
    return rows


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(os.path.join(PKG, rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    rows = cases()
    assert len(rows) == 40, len(rows)
    data = {"schema": 1, "package_version": "1.0.0",
            "claims": [{k: c[k] for k in ("id", "text", "label", "display_values")} for c in claims],
            "cases": rows}
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG), len(rows), "cases")


if __name__ == "__main__":
    main()
