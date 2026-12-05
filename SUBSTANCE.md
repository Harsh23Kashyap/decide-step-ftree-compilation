# Substance

## What an expert learns

Holding the jointree fixed, the decide step cut recursive compile calls by a geometric mean factor of 7.63 (interval 3.88 to 17.94) on 36 of 37 problems, while the circuit's model set stayed the same in every unit and its NNF node count stayed the same in 28 of 37.

## Strongest objection

Call count is a proxy for work, and this package has no clean speed result: the summed wall time favors decide off (223.5 s against 116.2 s), but jointree construction is charged to the on arm, so nobody yet knows whether the saved calls pay for the decide check. Also, 3 of 40 problems disagree with exact classification in both arms and were excluded, and the cause is unknown.

## Auditor verdict

Accept. The auditor traced 11 of 11 claims in claims.json to their evidence (10 by JSON pointer, C11 by summing wall_s over the 80 saved summaries in results/eval-file/out: 223.5 s on, 116.2 s off). The headline (36 of 37, ratio 7.63, interval 3.88 to 17.94) is backed by an independent validator (61 of 61 checks, 9 of 9 planted corruptions rejected) and a clean rerun (36 of 37, ratio 7.87). The package states its weak points beside the result: 3 of 40 problems excluded for disagreements of unknown cause, NNF nodes identical on only 28 of 37, 4 of 40 crashes at threshold 0.5, and no speed result. It is not thin: the result is a measured, rerun comparison on 37 units, not a restatement of the paper.
