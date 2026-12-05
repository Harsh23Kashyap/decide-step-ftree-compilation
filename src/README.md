# src

- `bnc_exact.py`: exact classification of every feature instantiation with numpy, read straight from the network file, used in place of the paper's ACE-based check to count disagreements with the compiled class formula.
- `cohort.py`: the evaluation cohort rule from PROTOCOL.md (40 problems, development targets left out).

Both are covered by `tests/test_study.py`.
