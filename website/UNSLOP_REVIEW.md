# Unslop review

Checklist: the signs list from unslop by Damir Sokolovsky, CC BY 4.0, commit 620163e. Screenshots viewed: qa/screenshots/desktop-home.png, and crops of qa/screenshots/phone-text-250.png and qa/screenshots/tablet-text-200.png. That is 3 of the 14 screenshots the QA run wrote.

## Direction

- Product: a study page on how much search the decide step removes when the authors' compiler turns a Bayesian network classifier into a circuit.
- Character: exact, patient, a little dry.
- World: a search tree on ledger paper; warm paper neutrals, graphite ink, one teal ink.
- Moment: the call bars with the cut mark, and the call-ratio dot strip.
- Signature: the cut mark across the decide-off bar where the decide-on search stopped.

## Audit by group

- Surfaces and color: no gradients, glows, blobs or glass. One neutral ramp and one accent. The accent is used only for the decide-on bar, the selected dot, the finding rule, links and the export button. No sign found.
- Type: headings at weight 500, no uppercase tracked labels, no italics for emphasis, figures in Menlo with tabular numbers. No sign found.
- Icons: none used. No emoji. No sign found.
- Spacing: 4px steps throughout; one padding for panels (20px), one row gap in the problem list (4px). No sign found.
- Copy: no greetings, no exclamation marks, no hype words; labels and buttons have no trailing periods. Every change is stated against its reference ("off over on", "against 17.1 in Table 2"). No sign found.
- Components: one chart with one highlighted series member; no badges; radius 4px on controls and 6px on panels. No sign found.
- Landing and hero: split layout, one action ("Open the problem bench"), no badge above the headline, no social proof. No sign found.
- Visuals: no images; the only visuals are the measured bars and the dot strip. No sign found.
- Motion: one user-started playback of 6 steps with Pause, skipped under reduced motion. No hover scaling, no pulsing. No sign found.
- Template look: the paper tint and the teal come from the ledger world, and the type pairing (Optima, Iowan Old Style, Menlo) was chosen for this page.

## Fixes made after looking

- The first-screen sentence on Table 2 showed our win95pts width (19.3 was the wrong value index) in place of the paper's 17.1. Fixed to read the paper's values from claim C10 (17.1 and 18.1).
- The chart's axis text rendered larger than body text on desktop because the SVG scaled up; the view box was widened so labels sit near body size.
- The "Saved results loaded" status line stays visible above the headline, in small muted text. Hiding it as a 1px screen-reader-only element failed the QA narrow-column check at 200 and 250 percent text, so it was kept visible.
- The heading size now scales down at narrow widths so the 250 percent phone view does not set one word per line for long runs.
- Earlier QA fixes: the problem list and the compare picker overflowed at 250 percent text on a phone, and the page shifted when content loaded (Lighthouse CLS 0.22 mobile). Both fixed before the passing run.

## Humanizer pass

The site copy (index.html, src/main.ts strings, 404.html) was read against /humanizer in doc mode. No promotional words, no rule-of-three padding, no hedging stacks, no em or en dashes. Claim sentences are shown verbatim from claims.json, so no fact or number was rewritten.

## Enlarged text

Both enlarged-text screenshots read cleanly: at 200 percent on a tablet the first screen holds the question, the paper's result and our finding with its control in one column; at 250 percent on a phone every sentence wraps in full words with hyphenation and no horizontal scroll.
