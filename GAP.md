# Gap

Paper: Zhang and Darwiche, "Scaling the Explanation of Multi-Class Bayesian Network Classifiers", arXiv 2603.14594v1.

## Demonstrated

- The paper compiles a class formula of a Bayesian network classifier into an OR-decomposable NNF by message passing over a feature tree cut from a jointree, with a DECIDE-NEGATIVE step that stops the search once a partial feature instantiation can no longer reach the target class.
- Table 2 reports average compilation width omega_T of 17.1 on win95pts (16 features) and 18.1 on cpcs54 (13 features), against brute-force widths of 25 and 27.
- Fig. 5 reports 492 of 554 problems solved within 4 hours against 166 of 554 for a Java baseline (BNC_SDD) on a Xeon E5-2670, across five networks with binary targets at two thresholds each.
- Assumptions: targets are roots, features are leaves, jointrees come from a heuristic, and runtime compares a Python implementation with a Java one.

## Reproducible here

- Correctness and width, on a development slice of 5 problems (3 of 33 win95pts targets, 2 of 12 cpcs54 targets): the authors' code ran unchanged on this laptop, its compiled circuits agreed with an independent exact classifier on all 5 of 5 problems (65,536 or 8,192 instances each), and positive counts matched the released `n_pos` on 5 of 5. See BASELINE_FIDELITY.md.
- Not reproducible here at quick depth: the 4-hour cactus plot (wall clock on different hardware), andes (single compiles up to 1,936 s in Table 3), and the BNC_SDD baseline (not released with the code).

## Weakness

- The paper does not isolate the contribution of DECIDE-NEGATIVE. Its runtime claim mixes the f-tree width bound, the early decision step and the implementation language, so the share of the speedup due to early decisions is not known.
- The jointree is not reproducible across processes: on the development slice, the same problem with fixed Python seeds and `PYTHONHASHSEED=0` gave 712 NNF nodes in 3 runs and 625 in 2, and cpcs54 jointree width came out as 13 or 14. The paper reports one width per network and no spread.

## Prior work

- The paper's own baseline compiles to an SDD (Shih, Choi and Darwiche, cited as BNC_SDD) and has no early decision step; the paper reports only end-to-end times against it.
- Not searched at quick depth: whether later work ablates the decision step. The closest paper met in the reading is the BNC_SDD compilation work the paper cites as its baseline.

## Outcomes

- Useful: on the evaluation cohort, the decide step lowers the number of recursive compile calls on a clear majority of problems while the compiled circuit stays the same. This would separate the effect of early decisions from the width bound.
- Tie: call counts within 5 percent in both directions (geometric mean ratio interval inside 0.95 to 1.05). Early decisions then matter little at this scale and the width bound carries the gain.
- Failure: the decide step raises call counts, or the circuits differ between arms (a correctness problem in one arm).
