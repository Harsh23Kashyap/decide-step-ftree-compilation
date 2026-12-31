(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))l(i);new MutationObserver(i=>{for(const h of i)if(h.type==="childList")for(const p of h.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&l(p)}).observe(document,{childList:!0,subtree:!0});function r(i){const h={};return i.integrity&&(h.integrity=i.integrity),i.referrerPolicy&&(h.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?h.credentials="include":i.crossOrigin==="anonymous"?h.credentials="omit":h.credentials="same-origin",h}function l(i){if(i.ep)return;i.ep=!0;const h=r(i);fetch(i.href,h)}})();async function N(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const s=await e.json();if(s.schema!==1||!Array.isArray(s.claims))throw new Error("unexpected data shape");return s}function A(e,s){try{const r=localStorage.getItem(e);if(!r)return s;const l=JSON.parse(r);return typeof l=="object"&&l!==null?{...s,...l}:s}catch{return s}}function D(e,s){try{localStorage.setItem(e,JSON.stringify(s))}catch{}}const R=window.matchMedia("(prefers-reduced-motion: reduce)");class B{constructor(s,r,l,i){this.steps=s,this.intervalMs=r,this.onStep=l,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(R.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(s){this.step=Math.max(0,Math.min(s,this.steps-1)),this.onStep(this.step)}stop(s){window.clearInterval(this.timer),this.timer=void 0,this.onState(s)}}function W(e,s,r,l){const i={schema:1,package_version:r.package_version,data_sha256:r.data_sha256,claim_ids:l,exported_at:new Date().toISOString(),...s},h=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),p=document.createElement("a");p.href=URL.createObjectURL(h),p.download=e,p.click(),URL.revokeObjectURL(p.href)}const q="decide-step-bench",S=document.querySelector("#status"),O=document.querySelector("#error"),x=document.querySelector("#app"),n=e=>e.replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s]),o=e=>e.toLocaleString("en-US"),y=e=>e.calls_off/e.calls_on,L=e=>e>=100?o(Math.round(e)):e.toFixed(2);function b(e,s){const r=e.claims.find(l=>l.id===s);return`<p class="claim">${n(r.text)} <span class="claim-label">(${n(r.id)}, ${n(r.label)})</span></p>`}function m(e,s,r){return n(e.claims.find(l=>l.id===s).display_values[r])}function T(e,s=e.calls_on/e.calls_off){const r=l=>`${(l*100).toFixed(2)}%`;return`<div class="bars">
    <div class="bar-row"><div class="bar-label"><span>Decide off</span><span class="num">${o(e.calls_off)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill off" style="width:100%"></div><div class="cut" style="left:${r(s)}"></div></div></div>
    <div class="bar-row"><div class="bar-label"><span>Decide on</span><span class="num">${o(e.calls_on)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill on" style="width:${r(s)}"></div></div></div>
    <p class="cut-note">The cut mark sits where the decide-on search stopped, at ${o(e.calls_on)} of ${o(e.calls_off)} recursive calls.</p>
  </div>`}function F(e,s){const $=Math.log10(2e4),u=c=>96+(Math.log10(c)-0)/($-0)*880,v={win95pts:56,cpcs54:112},E=[1,10,100,1e3,1e4],w=e.filter(c=>!c.excluded),M=w.map((c,k)=>{const _=c.problem===s,t=v[c.network]+(k%5-2)*4;return`<circle class="dot${_?" sel":""}" cx="${u(y(c)).toFixed(1)}" cy="${t}" r="${_?6:4.5}"><title>${n(c.problem)}: ${L(y(c))}</title></circle>${_?`<circle class="ring" cx="${u(y(c)).toFixed(1)}" cy="${t}" r="10"></circle>`:""}`}).join("");return`<svg viewBox="0 0 1000 170" role="img" aria-label="Dot strip of the off over on call ratio for ${w.length} evaluated problems on a log axis, win95pts and cpcs54 in separate rows; the selected problem is ringed">
    ${E.map(c=>`<line class="gridline" x1="${u(c)}" x2="${u(c)}" y1="28" y2="136"></line><text class="tick" x="${u(c)}" y="156" text-anchor="middle">${o(c)}</text>`).join("")}
    <line class="unity" x1="${u(1)}" x2="${u(1)}" y1="28" y2="136"></line>
    <text class="tick" x="84" y="60" text-anchor="end">win95pts</text>
    <text class="tick" x="84" y="116" text-anchor="end">cpcs54</text>
    <text class="tick" x="976" y="18" text-anchor="end">calls off over calls on, log scale</text>
    ${M}
  </svg>`}function H(e){const s=e.cases,r=s.filter(t=>!t.excluded),l=Number(e.claims.find(t=>t.id==="C2").display_values[0]),i=r.reduce((t,a)=>Math.abs(Math.log(y(a)/l))<Math.abs(Math.log(y(t)/l))?a:t),h=new Set(s.map(t=>t.problem)),p=A(q,{problem:i.problem,compare:""});let $=h.has(p.problem)?p.problem:i.problem,u=h.has(p.compare)&&p.compare!==$?p.compare:"";x.innerHTML=`
  <section class="split" aria-labelledby="q" style="margin-top:0">
    <div>
      <h1 id="q">Early decisions in classifier compilation</h1>
<details class="study-question"><summary>Read the full question</summary><p>How many recursive calls does the compiler save by returning once all remaining feature assignments lead to the same class?</p></details>
      <p class="lede">Zhang and Darwiche compile the class formula of a Bayesian network classifier, the set of feature instances that receive one class, by walking a feature tree cut from a jointree. Their Table 2 reports a mean compile width of ${m(e,"C10",1)} on win95pts and ${m(e,"C10",3)} on cpcs54, below the width of brute force.</p>
      <div class="finding">
        <p class="label">Our finding, the authors' compiler on win95pts and cpcs54 at the problem-file thresholds</p>
        <p>With the decide step on, the compiler made fewer recursive calls on ${m(e,"C1",0)} of ${m(e,"C1",1)} evaluated problems. Off over on, the geometric mean call ratio was ${m(e,"C2",0)} (${m(e,"C2",3)} percent interval ${m(e,"C2",1)} to ${m(e,"C2",2)}).</p>
        <p class="label">Control</p>
        <p>The same compiler on the same jointree with the decide step switched off. Model counts agreed between the two arms on ${m(e,"C4",0)} of ${m(e,"C4",0)} problems.</p>
      </div>
    </div>
    <div class="panel ledger">
      <h2>One saved problem: <span class="mono">${n(i.problem)}</span></h2>
      <p>The evaluated problem whose call ratio is closest to the geometric mean.</p>
      ${T(i)}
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
        <p>Mean width ${m(e,"C10",1)} over win95pts targets and ${m(e,"C10",3)} over cpcs54 targets, with minfill jointrees.</p>
      </div>
      <div class="half">
        <h2>Our study: the authors' compiler on ${m(e,"C7",1)} problems, SamIam jointrees</h2>
        <h3>Reproduction: compile width, SamIam jointrees, problem-file thresholds</h3>
        ${b(e,"C10")}
        <p>We ran the authors' code with SamIam's jointree heuristic, not minfill, and our cohort leaves out the development problems. We read the gap as a difference in setup.</p>
        <h3>Correctness against our exact classifier, problem-file thresholds</h3>
        ${b(e,"C7")}
        <p>Our check uses our own exact classifier in place of the authors' ACE-based check, and the cause of the disagreements is not diagnosed.</p>
        <h3>Extension: decide on against decide off, problem-file thresholds</h3>
        ${b(e,"C1")}${b(e,"C2")}${b(e,"C3")}${b(e,"C4")}
        <h3>Mechanism check: circuit size in both arms, problem-file thresholds</h3>
        ${b(e,"C8")}
        <h3>Validation and clean rerun of the problem-file run</h3>
        ${b(e,"C5")}${b(e,"C6")}
        <h3>Secondary run, threshold 0.5</h3>
        ${b(e,"C9")}
        <h3>Wall time, problem-file run, not tested</h3>
        ${b(e,"C11")}
      </div>
    </div>
  </section>

  <section id="bench" aria-labelledby="bench-h" tabindex="-1">
    <h2 id="bench-h">Problem bench: ${s.length} problems at the problem-file threshold</h2>
    <p>Pick a problem to see both arms' saved counts, compare it with a second problem and export the pair with its provenance.</p>
    <div class="bench">
      <div class="problem-list" role="group" aria-label="Problems">${["win95pts","cpcs54"].map(t=>`<h3>${t}</h3>${s.filter(a=>a.network===t).map(a=>`<button type="button" data-problem="${n(a.problem)}" aria-pressed="false"><span>${n(a.target)}</span><span class="note">${a.excluded?"excluded":L(y(a))}</span></button>`).join("")}`).join("")}</div>
      <div class="panel ledger sheet" id="sheet" aria-live="polite"></div>
    </div>
  </section>

  <section aria-labelledby="chart-h">
    <h2 id="chart-h">Call ratio per problem, decide off over decide on, problem-file thresholds</h2>
    <p>One dot per evaluated problem. The dashed line marks equal calls. The ${m(e,"C7",0)} problems excluded for disagreements are not plotted: ${s.filter(t=>t.excluded).map(t=>`<span class="mono">${n(t.problem)}</span>`).join(", ")}.</p>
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
      <ul class="plain">${e.claims.map(t=>`<li><span class="mono">${n(t.id)}</span> (${n(t.label)}): ${n(t.text)}</li>`).join("")}</ul>
      <p>Bench values come from the saved summaries in results/eval-file/out and the checks in results/eval-file/check.jsonl; build/check_projection.py compares each one back. Data file sha256: <span class="mono">${n(e.data_sha256)}</span>.</p>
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
  </section>`;const v=x.querySelector("#sheet"),E=x.querySelector("#chart");let w=null;const M=t=>s.find(a=>a.problem===t),c=()=>D(q,{problem:$,compare:u});function k(){const t=M($),a=u?M(u):null,f=(d,C,g)=>`<tr><th scope="row">${d}</th><td>${C}</td>${a?`<td>${g}</td>`:""}</tr>`;v.innerHTML=`
      <h3 id="sheet-title" class="mono">${n(t.problem)}</h3>
      ${t.excluded?`<p class="flag">Excluded from the primary test: the circuit disagrees with exact classification on ${o(t.disagree_on)} of ${o(t.instances)} instances with decide on and ${o(t.disagree_off)} with decide off.</p>`:""}
      <div id="cutbars">${T(t)}</div>
      <div class="controls">
        <button type="button" id="play">Step through the cut</button>
        <button type="button" id="pause" disabled>Pause</button>
        <span id="playstate" class="label" aria-live="polite">ready</span>
      </div>
      <dl class="pair-list">
        <dt>Network and target</dt><dd>${n(t.network)}, <span class="mono">${n(t.target)}</span></dd>
        <dt>Threshold</dt><dd class="num">${t.threshold}</dd>
        <dt>Features and instances</dt><dd><span class="num">${t.features}</span> binary features, <span class="num">${o(t.instances)}</span> instances</dd>
        <dt>Call ratio, off over on</dt><dd class="num">${L(y(t))}</dd>
        <dt>Saved summary</dt><dd class="mono">${n(t.source)}</dd>
      </dl>
      <div class="controls">
        <label>Compare with
          <select id="compare"><option value="">No comparison</option>${s.filter(d=>d.problem!==t.problem).map(d=>`<option value="${n(d.problem)}"${d.problem===u?" selected":""}>${n(d.problem)}</option>`).join("")}</select>
        </label>
        <button type="button" id="export" class="primary">Export ${a?"both problems":"this problem"}</button>
        <span id="export-status" class="label" aria-live="polite"></span>
      </div>
      <div class="compare scroll-region" role="region" aria-label="Evidence table" tabindex="0">
        <table>
          <thead><tr><th scope="col">Saved value</th><th scope="col" class="mono">${n(t.target)}</th>${a?`<th scope="col" class="mono">${n(a.target)}</th>`:""}</tr></thead>
          <tbody>
            ${f("Calls, decide on",o(t.calls_on),a&&o(a.calls_on))}
            ${f("Calls, decide off",o(t.calls_off),a&&o(a.calls_off))}
            ${f("Call ratio",L(y(t)),a&&L(y(a)))}
            ${f("NNF nodes, on and off",`${o(t.nodes_on)} and ${o(t.nodes_off)}`,a&&`${o(a.nodes_on)} and ${o(a.nodes_off)}`)}
            ${f("Models, on and off",`${o(t.models_on)} and ${o(t.models_off)}`,a&&`${o(a.models_on)} and ${o(a.models_off)}`)}
            ${f("Compile width, decide on",String(t.omega_t),a&&String(a.omega_t))}
            ${f("Disagreements, on and off",`${o(t.disagree_on)} and ${o(t.disagree_off)}`,a&&`${o(a.disagree_on)} and ${o(a.disagree_off)}`)}
          </tbody>
        </table>
      </div>`,x.querySelectorAll("[data-problem]").forEach(d=>d.setAttribute("aria-pressed",String(d.dataset.problem===$))),E.innerHTML=F(s,$),_(t),v.querySelector("#compare").addEventListener("change",d=>{u=d.target.value,c(),k()}),v.querySelector("#export").addEventListener("click",()=>{const d=[t,...a?[a]:[]],C=d.map(g=>({...g,ratio_off_over_on:Math.round(y(g)*100)/100}));W(`decide-step-${d.map(g=>g.problem).join("-vs-")}.json`,{problems:C},e,["C1","C2","C4","C7","C8"]),v.querySelector("#export-status").textContent=`Exported ${C.length===1?"one problem":"two problems"} with the data hash and claim ids`})}function _(t){const a=v.querySelector("#play"),f=v.querySelector("#pause"),d=v.querySelector("#playstate"),C=v.querySelector("#cutbars");if(R.matches){a.hidden=!0,f.hidden=!0,d.textContent="final state shown";return}const g=6;w?.pause(),w=new B(g,700,j=>{const I=1-j/(g-1)*(1-t.calls_on/t.calls_off);C.innerHTML=T(t,I)},j=>{d.textContent=j,f.disabled=j!=="playing",a.textContent=j==="done"?"Replay the cut":"Step through the cut"}),a.addEventListener("click",()=>{a.textContent?.startsWith("Replay")&&w.reset(),w.play()}),f.addEventListener("click",()=>w.pause())}x.querySelectorAll("[data-problem]").forEach(t=>t.addEventListener("click",()=>{$=t.dataset.problem,u===$&&(u=""),c(),k()})),k()}async function P(){S.setAttribute("aria-busy","true"),S.textContent="Loading saved results",O.hidden=!0;try{const e=await N();if(!Array.isArray(e.cases)||e.cases.length===0)throw new Error("no cases");H(e),x.hidden=!1,x.setAttribute("data-ready",""),S.setAttribute("aria-busy","false"),S.textContent="Saved results loaded"}catch{S.setAttribute("aria-busy","false"),S.textContent="",O.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{P()});P();
