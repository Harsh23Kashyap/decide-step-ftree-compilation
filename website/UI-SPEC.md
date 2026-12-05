# UI spec: the decide step in f-tree compilation

## Audience and job

A reader who knows Bayesian networks or knowledge compilation, possibly the paper's authors, with five minutes. The job: see what the paper set out to do and how its compiler works, see what we reproduced and how close it came, then check our extension on one real problem and leave with an exported record they can verify.

## Direction

- Product: a study page about compiling a Bayesian network classifier into a circuit, and how much search the early decision step removes.
- Character: exact, patient, a little dry.
- World: a search tree drawn on ledger paper. The compiler walks feature assignments as a tree; the decide step cuts a branch once its class is settled. The neutrals are warm paper and graphite ink; the accent is a deep teal ink used for the decide-on arm only.
- Moment: the call bar on the first screen and the call-ratio strip. Both carry the only accent on the page.
- Signature: a cut mark, a short vertical tick across the decide-off bar at the length of the decide-on bar, labelled with the call count where the search stopped. It appears in the first-screen bar, in the bench evidence sheet and nowhere else.

## Type pairing

System stacks, no web fonts. Headings in Optima (fallback Candara, Segoe UI, sans-serif) at weight 500. Body in Iowan Old Style (fallback Palatino, Georgia, serif) at 1.0625rem, line height 1.55. Call counts, ratios and problem names in Menlo (fallback Consolas, monospace) with tabular figures. Sizes: 2rem, 1.375rem, 1.125rem, 1rem, 0.875rem. Weights 400 and 500 only.

## Palette and contrast

Light: paper #f7f4ec, raised #fffdf7, ink #23211c, muted ink #5a564c, hairline #23211c at 12 percent, accent #00666b, decide-off bar #8a857a. Dark: paper #191a17, raised #22231f, ink #ece8dc, muted #b3ad9f, accent #5cc1c4, decide-off bar #7d776b. Every pair is listed in palette.json with its kind and checked by the QA runner (text 4.5:1, large text 3:1, lines and bars 3:1).

## Spacing

4px grid. Page edge 24px at small widths, 32px from 48rem. Section gap 48px, gap inside a group 12px, card padding 20px. Controls at least 44px tall.

## Layout archetype

Pruned-tree ledger split. First screen: the question and the paper's result in a left column, our finding with its denominator and its control beside one saved problem's two call bars on the right, and one action (open the bench). Below: the paper half and our half as two columns under headings that name their setting ("The paper: Table 2 width, minfill jointrees" and "Our study: call counts, SamIam jointrees, 40 problems"). Then the bench, then the chart, then closed disclosures for methods, limits, evidence, sources and licenses. Everything stacks to one column below 56rem and at 200 and 250 percent text.

## Signature visualisation

A horizontal pair of bars per problem: decide off in graphite at full length, decide on in teal, both on a log scale of recursive calls, with the cut mark. The measured chart is a strip of the 37 evaluated problems, one dot per problem at its off-over-on ratio on a log axis, the selected problem ringed, the tie at 1 drawn as a hairline. The 3 excluded problems are listed under the chart, not plotted.

## Control states

Buttons and list items: rest on raised surface with hairline; hover darkens the hairline; focus a 3px ink outline offset 2px; selected uses a 4px teal start border and aria-pressed or aria-current; disabled at 55 percent opacity with the reason in text. The compare picker is a native select. Export is one button with a status line after it.

## Motion

One playback: "Step through the cut" walks the selected problem's bar from the off count down to the on count in 6 finite steps, user started, with Pause, stopped on hidden tabs. Under reduced motion the Play button is hidden and the final state is shown. No other animation.

## Copy tone

Plain sentences, numbers with denominators, setting named in every claim. No exclamation marks, no hype words. Labels in sentence case without trailing periods. The differing results (3 of 40 correctness disagreements, width above Table 2) sit in our study section, framed as differences in setup, and are not on the first screen headline.

## Data rule

Every headline number on the page is read from claims.json through data.json. Per-problem values in the bench and chart come from results/eval-file (out summaries and check.jsonl), which the validator checked, and build/check_projection.py compares each one back.

## References used

- The paper's own Table 2 layout (arXiv 2603.14594v1): decided that width numbers sit in a two-column table with the paper's value beside ours.
- Edward Tufte's dot strips in "The Visual Display of Quantitative Information": decided one dot per problem on a log axis instead of bars.
- Unslop signs (Damir Sokolovsky, CC BY 4.0): removed uppercase tracked labels, kept one accent used on one series, hairlines instead of shadows.
- Ledger and engineering paper: decided the warm paper tint and the faint rule lines behind the bench evidence sheet.
