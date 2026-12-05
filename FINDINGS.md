# Findings: what the early decision step buys in f-tree compilation

Paper: Zhang and Darwiche, arXiv 2603.14594v1. Code: the authors' bnc2d at commit e10f10f, run unchanged apart from stubs for debug-only imports. Protocol sealed in `results/freeze.json` before the evaluation run.

## Primary result

With the decide step on, the compiler made fewer recursive `send_msg_and_compile` calls on 36 of 37 evaluated problems (actual local execution, `results/eval-file/analysis.json`). The remaining problem (cpcs54 var_11) tied at 5,649 calls in each arm. There were 36 discordant pairs, above the floor of 20. The one-sided sign test gives p = 1.5e-11. Off over on, the geometric mean call ratio is 7.63, with a 95 percent bootstrap interval of 3.88 to 17.94. Under the protocol the verdict is supported: the target was at least 26 of 40, and the result is 36 of 37.

## Control

The control is the same compiler on the same jointree with the decide step switched off (`DISABLE_DECIDE_NODE = True`), compiled in the same process from a deep copy of the jointree. Model counts agreed between the two arms on 37 of 37 units.

## Validation and rerun

- A separate validator (`validate/validate_eval.py`, which imports no package module) passed 61 of 61 checks. It recomputed the primary analysis exactly and rejected 9 of 9 planted corruptions (`results/eval-file-validation.json`).
- The clean rerun (`results/rerun.json`) matched the first run: 36 of 37 fewer calls, ratio 7.87 (interval 4.00 to 18.31), verdict supported, and the same 3 excluded problems. Per summary, 76 of 80 call counts and 80 of 80 model counts were identical. The other 4 call counts differ because the jointree varies between processes.

## What failed

- Correctness on 3 of 40 problems. The circuits for Win95pts PrtMpTPth, PrtPath and PrtPort disagree with our exact classifier on 9, 4 and 1 of 65,536 instances. The count is the same in both arms and the same in the rerun. The released `n_pos` still matches on 40 of 40. Following the protocol, these 3 problems are excluded from the primary test. We have not found the cause. A floating-point tie at the threshold is one possibility, and it is untested. Our setup differs from the paper's in two ways: SamIam jointrees instead of minfill, and our own exact classifier (`src/bnc_exact.py`) in place of the ACE-based check. Either could be involved.
- Mechanism check: the hypothesis expected the same NNF circuit in both arms. NNF node counts agreed on only 28 of 37 units. On 9 problems they differed by 1 to 177 nodes (DrvSet, EPSGrphc, NetPrint, NtwrkCnfg, PgOrnttnOK, PrtCbl, PrtDriver, PrtMem, PrtSpool), although the model sets matched.
- Secondary run at threshold 0.5. On 4 of 40 problems (Win95pts DSApplctn; cpcs54 var_4, var_5, var_9) the first arm crashed on the authors' `assert len(compile_ret) == 1` in compile_bnc.py line 425. We count these 4 as missing. On the other 36 there were 0 disagreements, and decide on made fewer calls on 35 of 36 (ratio 408.5, interval 110.0 to 1509.0). This run is descriptive only. The rerun showed the same 4 crashes.
- The rerun tolerance in PROTOCOL.md asks for 0 disagreements. The first run itself did not meet that (6 of 80 problem-arm rows), so `results/rerun.json` checks for the same correctness outcome as the first run and records the literal count.

## Width against Table 2

Mean omega_T on the decide-on arm was 18.74 on win95pts (27 units) against 17.1 in Table 2, and 19.3 on cpcs54 (10 units) against 18.1. We used SamIam jointrees, not the paper's minfill, and our evaluation cohort leaves out the 5 development targets. We read the gap as a difference in setup, not a failed reproduction.

## Limits

- The study covers 2 networks (win95pts, cpcs54), binary targets, all leaves as features and SamIam jointrees. It does not cover andes, tcc4e, emdec6g, multi-class targets or minfill jointrees.
- Problems on the same network share structure, and we applied no clustering correction (30 win95pts, 10 cpcs54 in the cohort).
- Call count stands in for work. We do not report speed. Summed wall time was 223.5 s with decide on and 116.2 s with it off. The on arm runs first and builds the shared jointree, so that comparison is confounded and we did not test it.

## Unrun

- Diagnosis of the 3 disagreements and of the 4 assertion crashes at 0.5.
- The full Table 2 average over all 33 and 12 targets, the andes networks and the 4-hour runtime comparison.
- A timing comparison with jointree construction outside the timed region.
