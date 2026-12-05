# Baseline fidelity

Written 2026-12-01 before the baseline ran. The Verdict section was filled after the run.

## Reported

- Table 2 of arXiv 2603.14594v1 (all leaves as features): average compilation width omega_T over targets is 17.1 for win95pts (jointree width omega 9, |X| 16, brute-force width omega + |X| = 25) and 18.1 for cpcs54 (omega 14, |X| 13, omega + |X| = 27).
- Section 4: the compiled formula is a class formula, so its models must equal the brute-force class of every feature instance.
- Released outputs: the authors do not release compiled circuits, logs or widths. Each problem file in the repository carries `n_pos`, the number of positive instances at the file's threshold. That count is the only released output, and the baseline replays it.

## Ours

- Code: the authors' bnc2d at commit e10f10f, run unchanged from a private copy. The runner stubs torch, klay, tqdm and graphviz, which the compiler imports but uses only at debug level above 0, and it replaces the ACE-based debug check with a capture of the root circuit.
- Jointree: SamIam's heuristic through lib/inflib.jar. The repository draws jointree seeds from Python's `random`; we seed it with 0 per problem. The paper reports minfill widths, so our omega can differ from 9 and 14.
- Correctness check: `src/bnc_exact.py`, written for this package, computes P(Y, X) by variable elimination and classifies all 2^|X| instances. Each check compares that classification with the models of the compiled root circuit.
- Development slice only: 5 problems (Win95pts AppOK, CblPrtHrdwrOK, DataFile; cpcs54 var_0, var_1) at the problem-file threshold, decide step on. The full Table 2 average over 33 plus 12 targets is not run in this stage.

## Tolerance

- Correctness: zero disagreements between the circuit's models and exact classification, out of 65,536 instances (win95pts) or 8,192 (cpcs54) per problem. Our count of positives must equal the released `n_pos` exactly.
- Width ordering: on every problem in the slice, omega_T is below omega + |X|.
- Width level: the slice's mean omega_T within 2 of the Table 2 average for each network (17.1 and 18.1). A gap of more than 2 is recorded as a discrepancy caused by the jointree heuristic, not as a failed reproduction, because the slice is 3 of 33 and 2 of 12 targets.

## Verdict

Filled 2026-12-01 after the run. Evidence: actual local execution, logs in `results/dev-baseline.log`, summaries in `results/dev-baseline/`, check output in `results/dev-baseline-check.jsonl`.

- Correctness: within tolerance. 0 disagreements on 5 of 5 problems (3 at 65,536 instances, 2 at 8,192). The same held for every other development run: 29 of 29 compiles, both decide arms.
- Released output replay: positive counts match `n_pos` on 5 of 5. win95pts files store a count (AppOK: 31,382 of 65,536); cpcs54 files store a fraction (0.5, matching 4,096 of 8,192).
- Width ordering: within tolerance. omega_T is below omega + |X| on 5 of 5 (win95pts 17 against 24 three times; cpcs54 24 against 26 and 18 against 26).
- Width level: win95pts mean omega_T is 17.0 over 3 targets against 17.1 reported, within tolerance. cpcs54 mean omega_T is 21.0 over 2 targets against 18.1 reported, a gap of 2.9, outside tolerance. Decision: recorded as a discrepancy from the jointree heuristic, not a failed reproduction. Our SamIam jointree widths were 8 for win95pts (paper's minfill: 9) and 13 or 14 for cpcs54 (paper: 14), and the slice holds 2 of 12 cpcs54 targets, one of which (var_0, omega_T 24) has a wide right path. The evaluation run reports omega_T over all 10 remaining cpcs54 targets as a secondary measure.
- Reproducibility note: the jointree varies across processes (AppOK gave 712 nodes in 3 processes and 625 in 2), so widths and sizes are per-run values, not fixed properties of a problem.
