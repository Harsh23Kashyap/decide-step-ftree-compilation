# Ideas

## Candidates

1. Decide-step ablation. Compile each problem with DECIDE-NEGATIVE on and off on a shared jointree and count recursive calls. Measures what the early decision buys, independent of machine speed. Cost: about 2 compiles of under 10 s each per problem on the development slice.
2. Jointree spread. Rebuild the jointree in separate processes several times per problem and report the spread of omega_T and NNF size. The paper reports a single width per network. Cost: grows with the number of repeats; cheap on win95pts.
3. Threshold placement. Compare the file threshold (mean posterior) with 0.5 on the same problems, measuring how much of the instance space is decided early as the class becomes unbalanced. Can run as a secondary measure of idea 1.
4. Independent checker at larger scale. Extend the exact classifier to andes (22 features, 4,194,304 instances) to check correctness where the authors used ACE. Cost: unmeasured, and andes compiles took up to 1,936 s in Table 3, so this is out of the quick time box.

## Novelty check

Not searched (quick depth). The closest paper met in the reading is the BNC_SDD compilation work the paper uses as its baseline, which has no early decision step and so does not ablate one. The paper itself reports no ablation of DECIDE-NEGATIVE in the sections read (sections 1, 4, 4.1, 5 and 7 in full; 3.2 skimmed).

## Chosen hypothesis

Idea 1, with idea 3 as a secondary measure.

Mechanism: DECIDE-NEGATIVE returns as soon as a partial instantiation's class is fixed for every completion, so the subtree below that point is never visited. The compiled circuit's models are unchanged, because the skipped instances are all negative either way.

Prediction: with the decide step on, the compiler makes fewer recursive `send_msg_and_compile` calls than with it off, on a majority of the 40 evaluation problems. The NNF node count and model set stay identical between arms.

Outcomes that can be told apart:
- Supported: one-sided sign test p < 0.05 on fewer calls, and the 95 percent bootstrap interval of the geometric mean ratio (off over on) lies above 1.
- Tie: the interval lies inside 0.95 to 1.05.
- Reversed: the interval lies below 1.
- Mechanism failure: any problem where node count or model count differs between arms.
