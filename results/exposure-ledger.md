# Exposure ledger

What was looked at before the seal, so the evaluation cohort stays unseen.

| Date | Data | Problems | What was seen | Why |
|---|---|---|---|---|
| 2026-12-01 | win95pts, cpcs54 problem files | all 45 | thresholds and `n_pos` fields (values listed, no compiles) | reading the problem format |
| 2026-12-01 | development slice | Win95pts AppOK, CblPrtHrdwrOK, DataFile; cpcs54 var_0, var_1 | compiles with decide on and off: widths, NNF size, call counts, masks | baseline fidelity, determinism check, discriminating-power check |
| 2026-12-01 | evaluation cohort | the other 40 | nothing compiled | held out for the sealed run |

No andes, tcc4e or emdec6g problem was compiled.
