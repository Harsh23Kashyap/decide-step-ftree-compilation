# Claims

Every sentence and number intended for the site or the email, with its evidence label and source. The machine-readable copy is `claims.json`.

- C1 (actual local execution): With the decide step on, the compiler made fewer recursive calls on 36 of 37 evaluated problems. Evidence: `results/eval-file/analysis.json#/fewer_calls_with_decide`, `results/eval-file/analysis.json#/units`.
- C2 (actual local execution): The geometric mean call ratio, off over on, was 7.63 with a 95 percent bootstrap interval of 3.88 to 17.94. Evidence: `results/eval-file/analysis.json#/geo_mean_ratio_off_over_on`, `results/eval-file/analysis.json#/ratio_ci95`.
- C3 (actual local execution): The one-sided sign test on 36 discordant pairs gives p = 1.5e-11; the protocol target was at least 26 of 40. Evidence: `results/eval-file/analysis.json#/sign_test_p_one_sided`, `PROTOCOL.md`.
- C4 (actual local execution): Model counts agreed between the decide-on and decide-off arms on 37 of 37 units. Evidence: `results/eval-file-validation.json#/recomputed/model_count_same_units`.
- C5 (separately implemented local validation): A separate validator passed 61 of 61 checks and rejected 9 of 9 planted corruptions. Evidence: `results/eval-file-validation.json#/checks`, `results/eval-file-validation.json#/corruption_tests`.
- C6 (clean rerun): A clean rerun matched: 36 of 37 fewer calls, ratio 7.87 with interval 4.00 to 18.31. Evidence: `results/rerun.json#/rerun`, `results/rerun.json#/matched`.
- C7 (actual local execution): On 3 of 40 problems the circuits disagree with exact classification on 9, 4 and 1 of 65,536 instances, in both arms; these 3 are excluded. Evidence: `results/eval-file/check.jsonl`, `results/eval-file/analysis.json#/excluded_for_disagreement`.
- C8 (actual local execution): NNF node counts agreed between arms on 28 of 37 units, not all 37 as the hypothesis expected; the 9 others differ by 1 to 177 nodes. Evidence: `results/eval-file/analysis.json#/mechanism_same_output_units`.
- C9 (actual local execution): At threshold 0.5, 4 of 40 problems crashed on an assertion in the authors' code; on the other 36, decide on made fewer calls on 35 (ratio 408.5, interval 110.0 to 1509.0). Evidence: `results/eval-0.5/analysis.json`, `results/rerun.json#/secondary_0.5_descriptive`.
- C10 (actual local execution): Mean omega_T was 18.74 on win95pts against 17.1 in Table 2, and 19.3 on cpcs54 against 18.1, with SamIam jointrees in place of minfill. Evidence: `results/eval-file/analysis.json#/omega_T_mean`.
- C11 (actual local execution): Summed wall time over 40 problems was 223.5 s with decide on and 116.2 s off, confounded by jointree construction in the first arm and not tested. Evidence: `results/eval-file/out`.
