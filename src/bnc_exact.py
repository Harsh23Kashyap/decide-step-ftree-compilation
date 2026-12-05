"""Exact classification of every feature instance of a binary-target Bayesian network classifier.

Independent of the authors' code: a Hugin .net reader plus variable elimination that returns
P(Y, X) for the full feature set X, from which the class of every instance follows directly.
"""
import re

import numpy as np

TARGET_STATE = 1


def read_hugin(path):
    text = open(path, encoding="utf-8").read()
    states = {}
    for m in re.finditer(r"node\s+(\S+)\s*\{(.*?)\}", text, re.S):
        s = re.search(r"states\s*=\s*\((.*?)\)\s*;", m.group(2), re.S)
        states[m.group(1)] = re.findall(r'"([^"]*)"', s.group(1))
    cpts = {}
    for m in re.finditer(r"potential\s*\(\s*(\S+)\s*\|([^)]*)\)\s*\{(.*?)\}", text, re.S):
        child, parents = m.group(1), m.group(2).split()
        nums = [float(x) for x in re.findall(r"[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?", m.group(3).split("=", 1)[1])]
        shape = [len(states[p]) for p in parents] + [len(states[child])]
        arr = np.array(nums, dtype=np.float64).reshape(shape)
        cpts[child] = (parents, arr)
    return states, cpts


def _multiply(fa, fb):
    va, a = fa
    vb, b = fb
    out = list(va) + [v for v in vb if v not in va]
    ea = a.reshape(a.shape + (1,) * (len(out) - len(va)))
    perm_b = [vb.index(v) for v in out if v in vb]
    bt = np.transpose(b, perm_b)
    shape_b = [bt.shape[[v for v in out if v in vb].index(v)] if v in vb else 1 for v in out]
    return out, ea * bt.reshape(shape_b)


def joint_over(states, cpts, keep):
    """P(keep) by variable elimination with a min-size greedy order; returns (vars, array)."""
    factors = [(list(ps) + [c], arr) for c, (ps, arr) in cpts.items()]
    keep = list(keep)
    to_elim = [v for v in states if v not in keep]
    while to_elim:
        def cost(v):
            vs = set()
            for fv, _ in factors:
                if v in fv:
                    vs.update(fv)
            return len(vs)
        v = min(to_elim, key=cost)
        to_elim.remove(v)
        touching = [f for f in factors if v in f[0]]
        factors = [f for f in factors if v not in f[0]]
        if not touching:
            continue
        prod = touching[0]
        for f in touching[1:]:
            prod = _multiply(prod, f)
        vs, arr = prod
        i = vs.index(v)
        factors.append((vs[:i] + vs[i + 1:], arr.sum(axis=i)))
    prod = factors[0]
    for f in factors[1:]:
        prod = _multiply(prod, f)
    vs, arr = prod
    return keep, np.transpose(arr, [vs.index(k) for k in keep])


def negative_mask(states, cpts, target, features, threshold):
    """Boolean array over sorted(features): True where P(target=state 1 | x) <= threshold."""
    feats = sorted(features)
    _, p = joint_over(states, cpts, feats + [target])
    num = p[..., TARGET_STATE]
    den = p.sum(axis=-1)
    post = np.divide(num, den, out=np.zeros_like(num), where=den > 0)
    return post <= threshold, post, den
