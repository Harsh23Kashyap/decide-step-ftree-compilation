# validate

- `validate_eval.py [run_dir] [out_json]`: separate validator written from PROTOCOL.md and the raw outputs. It imports no package module, recomputes the primary analysis, and checks that planted corruptions are rejected. Result for the primary run: `results/eval-file-validation.json` (61 of 61 checks, 9 of 9 corruptions rejected).
- `compare_rerun.py`: compares the clean rerun with the first run under the rerun tolerance and writes `results/rerun.json` (refuses to overwrite).

Both read the problem files from `private/bnc2d/problems`.
