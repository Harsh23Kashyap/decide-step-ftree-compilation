# What the early decision step buys in f-tree compilation

[Study website](https://harsh23kashyap.github.io/decide-step-ftree-compilation/)

This project tests one part of the compiler from Zhang and Darwiche, "Scaling the Explanation of Multi-Class Bayesian Network Classifiers" (arXiv 2603.14594v1). The compiler turns a Bayesian network classifier into a class formula over an f-tree. Its released code (bnc2d, commit e10f10f) has a decide step that returns early once a partial feature instantiation fixes the class for every completion. We asked how many recursive compile calls that step saves, holding everything else fixed.

## Finding

With the decide step on, the compiler made fewer recursive `send_msg_and_compile` calls on 36 of 37 evaluated problems; the remaining one (cpcs54 var_11) tied at 5,649 calls. The one-sided sign test gives p = 1.5e-11. The geometric mean call ratio, off over on, is 7.63 with a 95 percent bootstrap interval of 3.88 to 17.94. Evidence label: actual local execution.

Control: the same compiler on the same jointree with the decide step switched off (`DISABLE_DECIDE_NODE = True`), compiled in the same process. Model counts agreed between the two arms on 37 of 37 problems.

What did not hold up: 3 of the 40 cohort problems were excluded because their compiled formula disagrees with our exact classifier on 9, 4 and 1 of 65,536 instances in both arms, cause not found. NNF node counts matched between arms on 28 of 37, not all. Call count is a proxy for work; we report no speed result.

## What was reproduced, extended and built

- Reproduced (partly): mean compilation width omega_T against Table 2. We got 18.74 on win95pts (27 units) against 17.1, and 19.3 on cpcs54 (10 units) against 18.1, using SamIam jointrees instead of the paper's minfill.
- Extended and measured: the decide-on against decide-off comparison above, on a cohort of 40 binary-target problems (30 win95pts, 10 cpcs54) sealed before the run. A secondary run at threshold 0.5 is descriptive only: 4 of 40 problems crashed on an assertion in the authors' code, and decide on made fewer calls on 35 of 36 of the rest.
- Checked: a separate validator passed 61 of 61 checks and rejected 9 of 9 planted corruptions; a clean rerun matched (36 of 37, ratio 7.87, interval 4.00 to 18.31).
- Application: `website/` is a static page with the question, the result and its control, and a 40-problem bench where you can select a problem, compare two, step through its call counts and export the record.

## Layout

- `src/`: our exact classifier (`bnc_exact.py`) and the cohort rule (`cohort.py`)
- `scripts/`: evaluation runner, mask check, analysis, clean rerun
- `tests/`: unit tests
- `validate/`: the separate validator and the rerun comparison
- `results/`: raw outputs, receipts, the seal and analyses
- `environment/`: pinned Python environment
- `website/`: the site source and its checks

## Install and run

1. Python environment (needs uv and Java 17 or newer): `cd environment && uv sync --frozen`
2. The authors' code is not included because its repository has no license. Follow `environment/README.md` to clone bnc2d at commit e10f10feda922429b2f34b0ff715e1390fbd04c0 into `private/bnc2d`. The runner wrapper `private/run_compiler.py` is not public either, so the evaluation runs cannot be repeated from this release alone; the saved outputs in `results/` can be checked.
3. Tests: `environment/.venv/bin/python -B -m pytest -q -p no:cacheprovider tests` (6 tests).
4. Validator on saved outputs (needs the bnc2d problem files): `environment/.venv/bin/python -B validate/validate_eval.py results/eval-file "$(mktemp -d)/validation.json"`
5. Site: `cd website && npm ci && npm run build && npm run check`, then `npm run preview` (serves on 127.0.0.1). Export check: `python3 website/tools/check_export.py qa/exports/decide-step-Win95pts-DSApplctn.json`.

## Evidence labels

The primary result, the 0.5 run and the width numbers are actual local execution. The validator is separately implemented local validation. The rerun is a clean rerun. The site is locally QA checked (40 of 40 checks). Hosting is awaiting deployment.

## Limits

- 2 networks (win95pts, cpcs54), binary targets, all leaves as features, SamIam jointrees. Not covered: andes, tcc4e, emdec6g, multi-class targets, minfill jointrees.
- Problems on one network share structure; no clustering correction.
- Summed wall time was 223.5 s with decide on and 116.2 s off, but the on arm builds the shared jointree, so that comparison is confounded and untested.
- The 3 correctness disagreements and the 4 assertion crashes at 0.5 are not diagnosed.

## Licenses and credits

Our code is under the MIT license (`LICENSE`). The paper is by Yaofang Zhang and Adnan Darwiche. Dependencies and data sources are listed in `DATA_AND_LICENSES.md` and `THIRD_PARTY_NOTICES.md`.

This is an independent study by Harsh Kashyap. It is not affiliated with or endorsed by the paper's authors or UCLA. The code and text were written with help from AI coding assistants; every number comes from the saved runs in `results/`.
