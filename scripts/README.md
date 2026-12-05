# scripts

- `run_eval.py <file|0.5>`: runs each cohort problem with the decide step on and off and writes receipts, summaries and progress to `results/eval-<mode>/`. Refuses to start if the seal in `results/freeze.json` is broken or the run directory exists.
- `check_masks.py`: compares each compiled class formula with `src/bnc_exact.py` and writes `check.jsonl`.
- `analyze.py`: sign test, geometric mean ratio and bootstrap interval, written to `analysis.json`.
- `rerun_clean.py`: the same runner logic into `results/rerun-file` and `results/rerun-0.5`.

The runners call `private/run_compiler.py` and the authors' code in `private/bnc2d`, which are not public. `run_eval.py`, `analyze.py` and `rerun_clean.py` insert an absolute toolkit path into `sys.path`, so they run only on the machine that produced the results.
