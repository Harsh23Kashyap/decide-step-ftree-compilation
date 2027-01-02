import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { readPrefs, writePrefs } from "./prefs";
import { Playback, reducedMotion } from "./playback";
import { downloadJson } from "./export";

interface Case {
  problem: string; network: string; target: string; threshold: number; features: number; instances: number;
  calls_on: number; calls_off: number; nodes_on: number; nodes_off: number; models_on: number; models_off: number;
  omega_t: number; disagree_on: number; disagree_off: number; excluded: boolean; source: string;
}
type Data = StudyData & { cases: Case[]; claims: { id: string; text: string; label: string; display_values: string[] }[] };

const PREFS_KEY = "decide-step-bench";
const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const fmt = (n: number) => n.toLocaleString("en-US");
const ratioOf = (c: Case) => c.calls_off / c.calls_on;
const fmtRatio = (r: number) => (r >= 100 ? fmt(Math.round(r)) : r.toFixed(2));

function claimText(data: Data, id: string): string {
  const c = data.claims.find((x) => x.id === id)!;
  return `<p class="claim">${esc(c.text)} <span class="claim-label">(${esc(c.id)}, ${esc(c.label)})</span></p>`;
}
function v(data: Data, id: string, i: number): string {
  return esc(data.claims.find((x) => x.id === id)!.display_values[i]);
}

function bars(c: Case, onFraction = c.calls_on / c.calls_off): string {
  const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
  return `<div class="bars">
    <div class="bar-row"><div class="bar-label"><span>Decide off</span><span class="num">${fmt(c.calls_off)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill off" style="width:100%"></div><div class="cut" style="left:${pct(onFraction)}"></div></div></div>
    <div class="bar-row"><div class="bar-label"><span>Decide on</span><span class="num">${fmt(c.calls_on)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill on" style="width:${pct(onFraction)}"></div></div></div>
    <p class="cut-note">The cut mark sits where the decide-on search stopped, at ${fmt(c.calls_on)} of ${fmt(c.calls_off)} recursive calls.</p>
  </div>`;
}

const compactCallRatio = matchMedia("(max-width: 760px)");

function chart(cases: Case[], selected: string): string {
  const compact = compactCallRatio.matches;
  const W = compact ? 260 : 1000;
  const H = compact ? 217 : 170;
  const L = compact ? 21 : 96, R = 24, lo = 0, hi = Math.log10(20000);
  const bottom = H - 34;
  const x = (r: number) => L + ((Math.log10(r) - lo) / (hi - lo)) * (W - L - R);
  const lanes: Record<string, number> = { win95pts: compact ? 77 : 56, cpcs54: compact ? 146 : 112 };
  const ticks = [1, 10, 100, 1000, 10000];
  const used = cases.filter((c) => !c.excluded);
  const dots = used.map((c, i) => {
    const sel = c.problem === selected;
    const y = lanes[c.network] + ((i % 5) - 2) * 4;
    return `<circle class="dot${sel ? " sel" : ""}" cx="${x(ratioOf(c)).toFixed(1)}" cy="${y}" r="${sel ? 6 : compact ? 3.5 : 4.5}"><title>${esc(c.problem)}: ${fmtRatio(ratioOf(c))}</title></circle>${sel ? `<circle class="ring" cx="${x(ratioOf(c)).toFixed(1)}" cy="${y}" r="10"></circle>` : ""}`;
  }).join("");
  return `<svg class="${compact ? "compact-call-ratio" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot strip of the off over on call ratio for ${used.length} evaluated problems on a log axis, win95pts and cpcs54 in separate rows; the selected problem is ringed">
    ${ticks.map((t) => `<line class="gridline" x1="${x(t)}" x2="${x(t)}" y1="28" y2="${bottom}"></line><text class="tick" x="${x(t)}" y="${H - 14}" text-anchor="middle">${compact && t >= 1000 ? `${t / 1000}k` : fmt(t)}</text>`).join("")}
    <line class="unity" x1="${x(1)}" x2="${x(1)}" y1="28" y2="${bottom}"></line>
    <text class="tick" x="${compact ? L + 5 : L - 12}" y="${compact ? 53 : 60}" text-anchor="${compact ? "start" : "end"}">win95pts</text>
    <text class="tick" x="${compact ? L + 5 : L - 12}" y="${compact ? 120 : 116}" text-anchor="${compact ? "start" : "end"}">cpcs54</text>
    <text class="tick" x="${W - R}" y="18" text-anchor="end">${compact ? "Off / on calls (log scale)" : "calls off over calls on, log scale"}</text>
    ${dots}
  </svg>`;
}

function render(data: Data): void {
  const cases = data.cases;
  const used = cases.filter((c) => !c.excluded);
  const gm = Number(data.claims.find((c) => c.id === "C2")!.display_values[0]);
  const saved = used.reduce((a, b) => (Math.abs(Math.log(ratioOf(b) / gm)) < Math.abs(Math.log(ratioOf(a) / gm)) ? b : a));
  const names = new Set(cases.map((c) => c.problem));
  const prefs = readPrefs(PREFS_KEY, { problem: saved.problem, compare: "" });
  let current = names.has(prefs.problem) ? prefs.problem : saved.problem;
  let compare = names.has(prefs.compare) && prefs.compare !== current ? prefs.compare : "";

  app.innerHTML = `
  <section class="split" aria-labelledby="q" style="margin-top:0">
    <div>
      <h1 id="q">Early decisions in classifier compilation</h1>
<details class="study-question"><summary>Read the full question</summary><p>How many recursive calls does the compiler save by returning once all remaining feature assignments lead to the same class?</p></details>
      <p class="lede">Zhang and Darwiche compile the class formula of a Bayesian network classifier, the set of feature instances that receive one class, by walking a feature tree cut from a jointree. Their Table 2 reports a mean compile width of ${v(data, "C10", 1)} on win95pts and ${v(data, "C10", 3)} on cpcs54, below the width of brute force.</p>
      <div class="finding">
        <p class="label">Our finding, the authors' compiler on win95pts and cpcs54 at the problem-file thresholds</p>
        <p>With the decide step on, the compiler made fewer recursive calls on ${v(data, "C1", 0)} of ${v(data, "C1", 1)} evaluated problems. Off over on, the geometric mean call ratio was ${v(data, "C2", 0)} (${v(data, "C2", 3)} percent interval ${v(data, "C2", 1)} to ${v(data, "C2", 2)}).</p>
        <p class="label">Control</p>
        <p>The same compiler on the same jointree with the decide step switched off. Model counts agreed between the two arms on ${v(data, "C4", 0)} of ${v(data, "C4", 0)} problems.</p>
      </div>
    </div>
    <div class="panel ledger">
      <h2>One saved problem: <span class="mono">${esc(saved.problem)}</span></h2>
      <p>The evaluated problem whose call ratio is closest to the geometric mean.</p>
      ${bars(saved)}
      <a class="action" href="#bench">Open the problem bench</a>
    </div>
  </section>

  <section aria-label="The paper and our study">
    <div class="halves">
      <div class="half">
        <h2>The paper: class formulas compiled with minfill jointrees</h2>
        <h3>What it set out to do</h3>
        <p>Explain the decisions of a Bayesian network classifier by compiling each class into a circuit (an OR-decomposable NNF) from which complete and general reasons can be read in linear time, and scale that compilation past the earlier method, which handled only binary classes and ran out of time on larger networks.</p>
        <h3>Method in plain terms</h3>
        <p>The compiler takes a feature tree, a part of a jointree whose clusters cover the features and the class. It walks partial assignments of the features from left to right and builds a circuit of the instances that are not in the class. Before going deeper it asks whether the class is already settled for every way of finishing the current assignment. If it is, the decide step returns at once and the subtree below is never visited. The work is bounded by a compile width that is never larger than the jointree width plus the number of features.</p>
        <h3>Reported compile width, Table 2, all leaves as features</h3>
        <p>Mean width ${v(data, "C10", 1)} over win95pts targets and ${v(data, "C10", 3)} over cpcs54 targets, with minfill jointrees.</p>
      </div>
      <div class="half">
        <h2>Our study: the authors' compiler on ${v(data, "C7", 1)} problems, SamIam jointrees</h2>
        <h3>Reproduction: compile width, SamIam jointrees, problem-file thresholds</h3>
        ${claimText(data, "C10")}
        <p>We ran the authors' code with SamIam's jointree heuristic, not minfill, and our cohort leaves out the development problems. We read the gap as a difference in setup.</p>
        <h3>Correctness against our exact classifier, problem-file thresholds</h3>
        ${claimText(data, "C7")}
        <p>Our check uses our own exact classifier in place of the authors' ACE-based check, and the cause of the disagreements is not diagnosed.</p>
        <h3>Extension: decide on against decide off, problem-file thresholds</h3>
        ${claimText(data, "C1")}${claimText(data, "C2")}${claimText(data, "C3")}${claimText(data, "C4")}
        <h3>Mechanism check: circuit size in both arms, problem-file thresholds</h3>
        ${claimText(data, "C8")}
        <h3>Validation and clean rerun of the problem-file run</h3>
        ${claimText(data, "C5")}${claimText(data, "C6")}
        <h3>Secondary run, threshold 0.5</h3>
        ${claimText(data, "C9")}
        <h3>Wall time, problem-file run, not tested</h3>
        ${claimText(data, "C11")}
      </div>
    </div>
  </section>

  <section id="bench" aria-labelledby="bench-h" tabindex="-1">
    <h2 id="bench-h">Problem bench: ${cases.length} problems at the problem-file threshold</h2>
    <p>Pick a problem to see both arms' saved counts, compare it with a second problem and export the pair with its provenance.</p>
    <div class="bench">
      <div class="problem-list" role="group" aria-label="Problems">${["win95pts", "cpcs54"].map((net) => `<h3>${net}</h3>${cases.filter((c) => c.network === net).map((c) =>
        `<button type="button" data-problem="${esc(c.problem)}" aria-pressed="false"><span>${esc(c.target)}</span><span class="note">${c.excluded ? "excluded" : fmtRatio(ratioOf(c))}</span></button>`).join("")}`).join("")}</div>
      <div class="panel ledger sheet" id="sheet" aria-live="polite"></div>
    </div>
  </section>

  <section aria-labelledby="chart-h">
    <h2 id="chart-h">Call ratio per problem, decide off over decide on, problem-file thresholds</h2>
    <p>One dot per evaluated problem. The dashed line marks equal calls. The ${v(data, "C7", 0)} problems excluded for disagreements are not plotted: ${cases.filter((c) => c.excluded).map((c) => `<span class="mono">${esc(c.problem)}</span>`).join(", ")}.</p>
    <div class="scroll-region chart" role="region" aria-label="Call ratio chart" tabindex="0" id="chart"></div>
  </section>

  <section aria-labelledby="more-h">
    <h2 id="more-h">Methods, limits and sources</h2>
    <details><summary>Methods</summary><div>
      <ul class="plain">
        <li>Code: the authors' bnc2d at commit e10f10f, run unchanged apart from stubs for imports used only at debug level. It has no license, so it stays private and this page shows only our measurements.</li>
        <li>Pairing: each problem runs in a fresh process; the jointree is built once and both arms compile on a copy, because SamIam jointrees differ between processes.</li>
        <li>Arms: decide on is the paper's setting; decide off sets the authors' own switch that disables the decide step.</li>
        <li>Correctness: every circuit's models are compared with an exact classification of all feature instances by our own variable-elimination classifier.</li>
        <li>The protocol, cohort rule and analysis were sealed before the evaluation run; the development problems are not in the cohort.</li>
      </ul></div></details>
    <details><summary>Limits</summary><div>
      <ul class="plain">
        <li>Two networks, binary targets, all leaves as features and SamIam jointrees. The larger networks, multi-class targets and minfill jointrees are not covered.</li>
        <li>Problems on one network share structure, and no clustering correction was applied.</li>
        <li>Recursive calls stand in for work. This page makes no speed claim.</li>
        <li>The cause of the correctness disagreements and of the assertion crashes at threshold 0.5 is not diagnosed.</li>
      </ul></div></details>
    <details><summary>Evidence behind each claim</summary><div>
      <ul class="plain">${data.claims.map((c) => `<li><span class="mono">${esc(c.id)}</span> (${esc(c.label)}): ${esc(c.text)}</li>`).join("")}</ul>
      <p>Bench values come from the saved summaries in results/eval-file/out and the checks in results/eval-file/check.jsonl; build/check_projection.py compares each one back. Data file sha256: <span class="mono">${esc(data.data_sha256)}</span>.</p>
    </div></details>
    <details><summary>Checking an export</summary><div>
      <p>Run <code>python3 website/tools/check_export.py &lt;file&gt;</code> from the study folder. It recomputes the data hash, checks the claim ids, and compares every exported value with the saved problem.</p>
    </div></details>
    <details><summary>Sources and licenses</summary><div>
      <ul class="plain">
        <li>Paper: Zhang and Darwiche, "Scaling the Explanation of Multi-Class Bayesian Network Classifiers", <a href="https://arxiv.org/abs/2603.14594v1">arXiv</a>, version one.</li>
        <li>Code: <a href="https://github.com/victorzhangyf/bnc2d">bnc2d</a>, no license found, used privately.</li>
        <li>Design review checklist: unslop by Damir Sokolovsky, CC BY 4.0.</li>
      </ul></div></details>
  </section>`;

  const sheet = app.querySelector<HTMLElement>("#sheet")!;
  const chartBox = app.querySelector<HTMLElement>("#chart")!;
  compactCallRatio.onchange = () => { chartBox.innerHTML = chart(cases, current); };
  let playback: Playback | null = null;

  const byName = (n: string) => cases.find((c) => c.problem === n)!;
  const save = () => writePrefs(PREFS_KEY, { problem: current, compare });

  function drawSheet(): void {
    const c = byName(current);
    const other = compare ? byName(compare) : null;
    const row = (label: string, a: string, b?: string) => `<tr><th scope="row">${label}</th><td>${a}</td>${other ? `<td>${b}</td>` : ""}</tr>`;
    sheet.innerHTML = `
      <h3 id="sheet-title" class="mono">${esc(c.problem)}</h3>
      ${c.excluded ? `<p class="flag">Excluded from the primary test: the circuit disagrees with exact classification on ${fmt(c.disagree_on)} of ${fmt(c.instances)} instances with decide on and ${fmt(c.disagree_off)} with decide off.</p>` : ""}
      <div id="cutbars">${bars(c)}</div>
      <div class="controls">
        <button type="button" id="play">Step through the cut</button>
        <button type="button" id="pause" disabled>Pause</button>
        <span id="playstate" class="label" aria-live="polite">ready</span>
      </div>
      <dl class="pair-list">
        <dt>Network and target</dt><dd>${esc(c.network)}, <span class="mono">${esc(c.target)}</span></dd>
        <dt>Threshold</dt><dd class="num">${c.threshold}</dd>
        <dt>Features and instances</dt><dd><span class="num">${c.features}</span> binary features, <span class="num">${fmt(c.instances)}</span> instances</dd>
        <dt>Call ratio, off over on</dt><dd class="num">${fmtRatio(ratioOf(c))}</dd>
        <dt>Saved summary</dt><dd class="mono">${esc(c.source)}</dd>
      </dl>
      <div class="controls">
        <label>Compare with
          <select id="compare"><option value="">No comparison</option>${cases.filter((x) => x.problem !== c.problem).map((x) => `<option value="${esc(x.problem)}"${x.problem === compare ? " selected" : ""}>${esc(x.problem)}</option>`).join("")}</select>
        </label>
        <button type="button" id="export" class="primary">Export ${other ? "both problems" : "this problem"}</button>
        <span id="export-status" class="label" aria-live="polite"></span>
      </div>
      <div class="compare scroll-region" role="region" aria-label="Evidence table" tabindex="0">
        <table>
          <thead><tr><th scope="col">Saved value</th><th scope="col" class="mono">${esc(c.target)}</th>${other ? `<th scope="col" class="mono">${esc(other.target)}</th>` : ""}</tr></thead>
          <tbody>
            ${row("Calls, decide on", fmt(c.calls_on), other && fmt(other.calls_on))}
            ${row("Calls, decide off", fmt(c.calls_off), other && fmt(other.calls_off))}
            ${row("Call ratio", fmtRatio(ratioOf(c)), other && fmtRatio(ratioOf(other)))}
            ${row("NNF nodes, on and off", `${fmt(c.nodes_on)} and ${fmt(c.nodes_off)}`, other && `${fmt(other.nodes_on)} and ${fmt(other.nodes_off)}`)}
            ${row("Models, on and off", `${fmt(c.models_on)} and ${fmt(c.models_off)}`, other && `${fmt(other.models_on)} and ${fmt(other.models_off)}`)}
            ${row("Compile width, decide on", String(c.omega_t), other && String(other.omega_t))}
            ${row("Disagreements, on and off", `${fmt(c.disagree_on)} and ${fmt(c.disagree_off)}`, other && `${fmt(other.disagree_on)} and ${fmt(other.disagree_off)}`)}
          </tbody>
        </table>
      </div>`;
    app.querySelectorAll<HTMLButtonElement>("[data-problem]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.problem === current)));
    chartBox.innerHTML = chart(cases, current);
    wirePlayback(c);
    sheet.querySelector<HTMLSelectElement>("#compare")!.addEventListener("change", (e) => { compare = (e.target as HTMLSelectElement).value; save(); drawSheet(); });
    sheet.querySelector<HTMLButtonElement>("#export")!.addEventListener("click", () => {
      const picked = [c, ...(other ? [other] : [])];
      const records = picked.map((x) => ({ ...x, ratio_off_over_on: Math.round(ratioOf(x) * 100) / 100 }));
      downloadJson(`decide-step-${picked.map((x) => x.problem).join("-vs-")}.json`, { problems: records }, data, ["C1", "C2", "C4", "C7", "C8"]);
      sheet.querySelector<HTMLElement>("#export-status")!.textContent = `Exported ${records.length === 1 ? "one problem" : "two problems"} with the data hash and claim ids`;
    });
  }

  function wirePlayback(c: Case): void {
    const play = sheet.querySelector<HTMLButtonElement>("#play")!;
    const pause = sheet.querySelector<HTMLButtonElement>("#pause")!;
    const state = sheet.querySelector<HTMLElement>("#playstate")!;
    const box = sheet.querySelector<HTMLElement>("#cutbars")!;
    if (reducedMotion.matches) { play.hidden = true; pause.hidden = true; state.textContent = "final state shown"; return; }
    const steps = 6;
    playback?.pause();
    playback = new Playback(steps, 700, (i) => {
      const frac = 1 - (i / (steps - 1)) * (1 - c.calls_on / c.calls_off);
      box.innerHTML = bars(c, frac);
    }, (s) => {
      state.textContent = s;
      pause.disabled = s !== "playing";
      play.textContent = s === "done" ? "Replay the cut" : "Step through the cut";
    });
    play.addEventListener("click", () => { if (play.textContent?.startsWith("Replay")) playback!.reset(); playback!.play(); });
    pause.addEventListener("click", () => playback!.pause());
  }

  app.querySelectorAll<HTMLButtonElement>("[data-problem]").forEach((b) => b.addEventListener("click", () => {
    current = b.dataset.problem!;
    if (compare === current) compare = "";
    save();
    drawSheet();
  }));
  drawSheet();
}

async function start(): Promise<void> {
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  errorBox.hidden = true;
  try {
    const data = (await loadData()) as Data;
    if (!Array.isArray(data.cases) || data.cases.length === 0) throw new Error("no cases");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
