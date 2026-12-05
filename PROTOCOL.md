# Protocol: what the early decision step buys in f-tree compilation

## Status at registration

UNRUN; locally frozen on 2026-12-01 by `python3 -m prt seal`. Only the development slice of 5 problems was compiled before the seal (see `results/exposure-ledger.md`).

## Question

In the compiler of Zhang and Darwiche (arXiv 2603.14594v1, code bnc2d at e10f10f), how much compile work does DECIDE-NEGATIVE save, holding the jointree and the compiled circuit fixed?

## Hypothesis

With the decide step on, the compiler makes fewer recursive `send_msg_and_compile` calls than with it off, on a majority of evaluation problems, and the compiled circuit (NNF node count and model set) is the same in both arms. Mechanism: the decide step returns once a partial feature instantiation's class is fixed for every completion, so subtrees below it are never visited, and the skipped instances are negative either way.

## Data

The authors' problem files for win95pts (33 targets, 16 binary features) and cpcs54 (12 targets, 13 binary features), and the networks bundled with bnc2d, pinned by sha256 in FEASIBILITY.md. Thresholds: the value in each problem file (the mean posterior, per the paper) for the primary endpoint; 0.5 for a secondary run.

## Evaluation cohort

Rule fixed now (`src/cohort.py`): every win95pts and cpcs54 problem file except the development slice (Win95pts AppOK, CblPrtHrdwrOK, DataFile; cpcs54 var_0, var_1). That leaves 40 problems: 30 win95pts and 10 cpcs54. The development slice was used before the seal for the baseline and the discriminating-power check and is not part of the evaluation.

## Methods

- Runner: `scripts/run_eval.py <file|0.5>` checks the seal, refuses an existing run directory, and for each problem calls `private/run_compiler.py ... both <problem>` in a fresh process with `PYTHONHASHSEED=0` and Python `random` seeded with 0, keeping a gzip receipt per problem and a JSONL progress file.
- Pairing: within one process the jointree is built once per problem and each arm compiles on a deep copy, because SamIam's jointree differs between processes (712 against 625 NNF nodes for the same problem on the development slice).
- Arms: decide on (the paper's setting) and decide off (`DISABLE_DECIDE_NODE = True`, a switch in the authors' config). Everything else is the authors' code, unchanged.
- Correctness: `scripts/check_masks.py` compares each circuit's models with the independent exact classifier `src/bnc_exact.py` over all instances.
- Analysis: `scripts/analyze.py <run_dir>`.

## Control

The same compiler on the same jointree with the decide step off. This is the strongest equally informed control: it has the same f-tree, the same width bound and the same caches, and differs only in the early return.

## Primary endpoint

Per problem, the recursive call counts of the two arms at the file threshold. Target: decide on makes fewer calls on at least 26 of 40 problems (the one-sided sign test critical value at alpha 0.05), with the 95 percent bootstrap interval of the geometric mean ratio (off over on) above 1.

## Analysis plan

- Independent unit: one problem (network, target, feature set, threshold). Problems on the same network share a network; there is no clustering correction, and the per-network split (30 win95pts, 10 cpcs54) is reported alongside.
- Test: one-sided exact sign test on the discordant pairs (pairs with equal call counts are dropped). Discordant-pair floor: at least 20 discordant pairs; fewer makes the result inconclusive.
- Effect size: geometric mean of off over on call counts, with a percentile bootstrap interval, 10,000 resamples, numpy default_rng seed 0.
- Minimum detectable effect and sample size: with 40 units the sign test has power 0.80 at a true proportion of 0.70 and power 0.992 at 0.80. The precision floor is a worst-case 95 percent half-width of 0.155 on the proportion, which needs 40 units; 40 is therefore the smallest cohort that clears the floor, and it equals the number of problems outside the development slice.
- Equivalence margin for a tie: the bootstrap interval of the ratio lies inside 0.95 to 1.05. With all pairs exactly equal there are no discordant pairs, the floor fails and the result is inconclusive rather than a tie; the call counts would then be reported as identical.
- Verdicts: supported (p < 0.05 and interval above 1), tie (interval inside the margin), reversed (interval below 1), otherwise inconclusive.
- Discriminating-power check, done before the seal on the development slice (`results/discriminating-power.json`): the call ratio was 3.76, 12.97 and 3.94 on the 3 win95pts problems and above 1 on both cpcs54 problems. These came from separate on and off processes; AppOK was repeated paired in one process with the same counts (17,286 against 65,064). The NNF node count was identical between arms on 5 of 5, so node count cannot discriminate between arms. The planned size endpoint was dropped for that reason, and the call count took its place.

## Secondary measures

- Mechanism check: the number of problems where NNF node count and model count agree between arms (expected 40 of 40), and the number of problems with zero disagreements against exact classification in each arm (expected 40 of 40).
- Mean omega_T per network on the decide-on arm, against Table 2 (17.1 and 18.1).
- The same primary analysis at threshold 0.5 (`run_eval.py 0.5`), to see whether the call savings change when the threshold moves away from the mean posterior. Descriptive only.
- Wall time per arm, reported but not tested: it depends on this machine and on the shared heavy-job lock.

## Costs

About 160 compiles (40 problems by 2 arms by 2 threshold modes) at 0.35 to 10.4 s each on the development slice, so an estimated 30 minutes or less of CPU, one job at a time under `prt heavy`. Disk: under 50 MB of masks and receipts.

## Rerun tolerance

Call counts and NNF sizes depend on the jointree, which varies across processes, so a clean rerun is not expected to give identical per-problem counts. Tolerance: the verdict and the direction of the primary endpoint must match, the count of problems with fewer calls must stay within 4 of the first run, and the correctness checks must again show 0 disagreements.

## Failure handling

- A problem that crashes or exceeds 1,800 s keeps its receipt and counts as missing; missing problems are reported, not replaced. If more than 4 of 40 are missing, the result is inconclusive.
- Any disagreement with exact classification in either arm is reported as a correctness failure for that arm and the problem is excluded from the primary test, with the exclusion stated.
- Any change to code or protocol after the seal goes in `AMENDMENT-<n>.md` with a new run directory.

## Validation scope

The result covers the authors' Python compiler at commit e10f10f with SamIam jointrees on two networks with binary targets and all leaves as features. It says nothing about andes, tcc4e, emdec6g, multi-class targets, minfill jointrees or wall-clock speed.

## Unrun

- `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_eval.py file`
- `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_eval.py 0.5`
- `cd . && environment/.venv/bin/python scripts/check_masks.py results/eval-file/out private/bnc2d/problems private/bnc2d/networks > results/eval-file/check.jsonl` (and the same for `eval-0.5`)
- `cd . && environment/.venv/bin/python scripts/analyze.py results/eval-file` (and `results/eval-0.5`)
- The full Table 2 average over all 33 and 12 targets, the andes networks, and the 4-hour runtime comparison.
