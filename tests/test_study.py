import json
import os
import sys

import numpy as np
import pytest

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "scripts"))
import analyze  # noqa: E402
import bnc_exact  # noqa: E402
import cohort  # noqa: E402
import run_eval  # noqa: E402

NET = """net
{
}
node Y
{
    states = ("a" "b");
}
node X1
{
    states = ("f" "t");
}
node X2
{
    states = ("f" "t");
}
potential (Y |)
{
    data = (0.7 0.3);
}
potential (X1 | Y)
{
    data = ((0.9 0.1)
        (0.2 0.8));
}
potential (X2 | Y)
{
    data = ((0.6 0.4)
        (0.5 0.5));
}
"""


def test_exact_posterior_matches_bayes_rule(tmp_path):
    p = tmp_path / "tiny.net"
    p.write_text(NET)
    states, cpts = bnc_exact.read_hugin(str(p))
    neg, post, den = bnc_exact.negative_mask(states, cpts, "Y", ["X1", "X2"], 0.5)
    py = np.array([0.7, 0.3])
    x1 = np.array([[0.9, 0.1], [0.2, 0.8]])
    x2 = np.array([[0.6, 0.4], [0.5, 0.5]])
    for i in range(2):
        for j in range(2):
            joint = py * x1[:, i] * x2[:, j]
            assert post[i, j] == pytest.approx(joint[1] / joint.sum())
    assert den.sum() == pytest.approx(1.0)
    assert neg.tolist() == (post <= 0.5).tolist()


def test_cohort_excludes_dev_slice():
    names = cohort.evaluation_cohort(os.path.join(PKG, "private", "bnc2d", "problems"))
    assert len(names) == 40
    assert not set(names) & cohort.DEV_SLICE
    assert all(n.startswith(cohort.PREFIXES) for n in names)


def _write_pair(d, name, on_calls, off_calls):
    for arm, calls in (("on", on_calls), ("off", off_calls)):
        (d / f"{name}-{arm}.json").write_text(json.dumps(
            {"problem": name, "decide": arm, "recursive_calls": calls, "n_nodes": 5, "n_models": 3, "ft_width": 17}))


def test_analyze_supported_and_tie(tmp_path):
    sup = tmp_path / "sup"
    sup.mkdir()
    for i in range(40):
        _write_pair(sup, f"Win95pts-{i}.json", 100, 400)
    r = analyze.analyze(str(sup))
    assert r["verdict"] == "supported" and r["fewer_calls_with_decide"] == 40
    assert r["geo_mean_ratio_off_over_on"] == pytest.approx(4.0)
    tie = tmp_path / "tie"
    tie.mkdir()
    for i in range(40):
        _write_pair(tie, f"Win95pts-{i}.json", 100, 100)
    assert analyze.analyze(str(tie))["verdict"] == "inconclusive"


def test_analyze_floor_and_exclusion(tmp_path):
    d = tmp_path / "few"
    d.mkdir()
    for i in range(40):
        _write_pair(d, f"Win95pts-{i}.json", 100, 102 if i % 2 else 98)
    r = analyze.analyze(str(d))
    assert r["discordant"] == 40 and r["verdict"] == "tie"
    bad = [{"problem": f"Win95pts-{i}.json", "disagreements": 1} for i in range(5)]
    r = analyze.analyze(str(d), check_rows=bad)
    assert r["units"] == 35 and r["verdict"] == "inconclusive"
    assert len(r["excluded_for_disagreement"]) == 5


def test_runner_refuses_broken_seal(monkeypatch):
    monkeypatch.setattr(run_eval.integrity, "check_seal", lambda pkg: ["changed: PROTOCOL.md"])
    with pytest.raises(SystemExit, match="seal check failed"):
        run_eval.main("file")


def test_runner_refuses_existing_run_dir(monkeypatch, tmp_path):
    monkeypatch.setattr(run_eval.integrity, "check_seal", lambda pkg: [])
    monkeypatch.setattr(run_eval, "PKG", str(tmp_path))
    (tmp_path / "results" / "eval-file").mkdir(parents=True)
    with pytest.raises(FileExistsError):
        run_eval.main("file")
