(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const l of i)if(l.type==="childList")for(const p of l.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&n(p)}).observe(document,{childList:!0,subtree:!0});function o(i){const l={};return i.integrity&&(l.integrity=i.integrity),i.referrerPolicy&&(l.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?l.credentials="include":i.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function n(i){if(i.ep)return;i.ep=!0;const l=o(i);fetch(i.href,l)}})();async function D(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const a=await e.json();if(a.schema!==1||!Array.isArray(a.claims))throw new Error("unexpected data shape");return a}function B(e,a){try{const o=localStorage.getItem(e);if(!o)return a;const n=JSON.parse(o);return typeof n=="object"&&n!==null?{...a,...n}:a}catch{return a}}function F(e,a){try{localStorage.setItem(e,JSON.stringify(a))}catch{}}const P=window.matchMedia("(prefers-reduced-motion: reduce)");class H{constructor(a,o,n,i){this.steps=a,this.intervalMs=o,this.onStep=n,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(P.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(a){this.step=Math.max(0,Math.min(a,this.steps-1)),this.onStep(this.step)}stop(a){window.clearInterval(this.timer),this.timer=void 0,this.onState(a)}}function U(e,a,o,n){const i={schema:1,package_version:o.package_version,data_sha256:o.data_sha256,claim_ids:n,exported_at:new Date().toISOString(),...a},l=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),p=document.createElement("a");p.href=URL.createObjectURL(l),p.download=e,p.click(),URL.revokeObjectURL(p.href)}const q="decide-step-bench",k=document.querySelector("#status"),O=document.querySelector("#error"),C=document.querySelector("#app"),c=e=>e.replace(/[&<>"]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[a]),r=e=>e.toLocaleString("en-US"),$=e=>e.calls_off/e.calls_on,E=e=>e>=100?r(Math.round(e)):e.toFixed(2);function v(e,a){const o=e.claims.find(n=>n.id===a);return`<p class="claim">${c(o.text)} <span class="claim-label">(${c(o.id)}, ${c(o.label)})</span></p>`}function m(e,a,o){return c(e.claims.find(n=>n.id===a).display_values[o])}function T(e,a=e.calls_on/e.calls_off){const o=n=>`${(n*100).toFixed(2)}%`;return`<div class="bars">
    <div class="bar-row"><div class="bar-label"><span>Decide off</span><span class="num">${r(e.calls_off)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill off" style="width:100%"></div><div class="cut" style="left:${o(a)}"></div></div></div>
    <div class="bar-row"><div class="bar-label"><span>Decide on</span><span class="num">${r(e.calls_on)} calls</span></div>
      <div class="track" aria-hidden="true"><div class="fill on" style="width:${o(a)}"></div></div></div>
    <p class="cut-note">The cut mark sits where the decide-on search stopped, at ${r(e.calls_on)} of ${r(e.calls_off)} recursive calls.</p>
  </div>`}const I=matchMedia("(max-width: 760px)");function R(e,a){const o=I.matches,n=o?260:1e3,i=o?217:170,l=o?21:96,p=24,f=0,g=Math.log10(2e4),b=i-34,y=d=>l+(Math.log10(d)-f)/(g-f)*(n-l-p),x={win95pts:o?77:56,cpcs54:o?146:112},L=[1,10,100,1e3,1e4],_=e.filter(d=>!d.excluded),j=_.map((d,t)=>{const s=d.problem===a,u=x[d.network]+(t%5-2)*4;return`<circle class="dot${s?" sel":""}" cx="${y($(d)).toFixed(1)}" cy="${u}" r="${s?6:o?3.5:4.5}"><title>${c(d.problem)}: ${E($(d))}</title></circle>${s?`<circle class="ring" cx="${y($(d)).toFixed(1)}" cy="${u}" r="10"></circle>`:""}`}).join("");return`<svg class="${o?"compact-call-ratio":""}" viewBox="0 0 ${n} ${i}" role="img" aria-label="Dot strip of the off over on call ratio for ${_.length} evaluated problems on a log axis, win95pts and cpcs54 in separate rows; the selected problem is ringed">
    ${L.map(d=>`<line class="gridline" x1="${y(d)}" x2="${y(d)}" y1="28" y2="${b}"></line><text class="tick" x="${y(d)}" y="${i-14}" text-anchor="middle">${o&&d>=1e3?`${d/1e3}k`:r(d)}</text>`).join("")}
    <line class="unity" x1="${y(1)}" x2="${y(1)}" y1="28" y2="${b}"></line>
    <text class="tick" x="${o?l+5:l-12}" y="${o?53:60}" text-anchor="${o?"start":"end"}">win95pts</text>
    <text class="tick" x="${o?l+5:l-12}" y="${o?120:116}" text-anchor="${o?"start":"end"}">cpcs54</text>
    <text class="tick" x="${n-p}" y="18" text-anchor="end">${o?"Off / on calls (log scale)":"calls off over calls on, log scale"}</text>
    ${j}
  </svg>`}function W(e){const a=e.cases,o=a.filter(t=>!t.excluded),n=Number(e.claims.find(t=>t.id==="C2").display_values[0]),i=o.reduce((t,s)=>Math.abs(Math.log($(s)/n))<Math.abs(Math.log($(t)/n))?s:t),l=new Set(a.map(t=>t.problem)),p=B(q,{problem:i.problem,compare:""});let f=l.has(p.problem)?p.problem:i.problem,g=l.has(p.compare)&&p.compare!==f?p.compare:"";C.innerHTML=`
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
      <h2>One saved problem: <span class="mono">${c(i.problem)}</span></h2>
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
        ${v(e,"C10")}
        <p>We ran the authors' code with SamIam's jointree heuristic, not minfill, and our cohort leaves out the development problems. We read the gap as a difference in setup.</p>
        <h3>Correctness against our exact classifier, problem-file thresholds</h3>
        ${v(e,"C7")}
        <p>Our check uses our own exact classifier in place of the authors' ACE-based check, and the cause of the disagreements is not diagnosed.</p>
        <h3>Extension: decide on against decide off, problem-file thresholds</h3>
        ${v(e,"C1")}${v(e,"C2")}${v(e,"C3")}${v(e,"C4")}
        <h3>Mechanism check: circuit size in both arms, problem-file thresholds</h3>
        ${v(e,"C8")}
        <h3>Validation and clean rerun of the problem-file run</h3>
        ${v(e,"C5")}${v(e,"C6")}
        <h3>Secondary run, threshold 0.5</h3>
        ${v(e,"C9")}
        <h3>Wall time, problem-file run, not tested</h3>
        ${v(e,"C11")}
      </div>
    </div>
  </section>

  <section id="bench" aria-labelledby="bench-h" tabindex="-1">
    <h2 id="bench-h">Problem bench: ${a.length} problems at the problem-file threshold</h2>
    <p>Pick a problem to see both arms' saved counts, compare it with a second problem and export the pair with its provenance.</p>
    <div class="bench">
      <div class="problem-list" role="group" aria-label="Problems">${["win95pts","cpcs54"].map(t=>`<h3>${t}</h3>${a.filter(s=>s.network===t).map(s=>`<button type="button" data-problem="${c(s.problem)}" aria-pressed="false"><span>${c(s.target)}</span><span class="note">${s.excluded?"excluded":E($(s))}</span></button>`).join("")}`).join("")}</div>
      <div class="panel ledger sheet" id="sheet" aria-live="polite"></div>
    </div>
  </section>

  <section aria-labelledby="chart-h">
    <h2 id="chart-h">Call ratio per problem, decide off over decide on, problem-file thresholds</h2>
    <p>One dot per evaluated problem. The dashed line marks equal calls. The ${m(e,"C7",0)} problems excluded for disagreements are not plotted: ${a.filter(t=>t.excluded).map(t=>`<span class="mono">${c(t.problem)}</span>`).join(", ")}.</p>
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
      <ul class="plain">${e.claims.map(t=>`<li><span class="mono">${c(t.id)}</span> (${c(t.label)}): ${c(t.text)}</li>`).join("")}</ul>
      <p>Bench values come from the saved summaries in results/eval-file/out and the checks in results/eval-file/check.jsonl; build/check_projection.py compares each one back. Data file sha256: <span class="mono">${c(e.data_sha256)}</span>.</p>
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
  </section>`;const b=C.querySelector("#sheet"),y=C.querySelector("#chart");I.onchange=()=>{y.innerHTML=R(a,f)};let x=null;const L=t=>a.find(s=>s.problem===t),_=()=>F(q,{problem:f,compare:g});function j(){const t=L(f),s=g?L(g):null,u=(h,S,w)=>`<tr><th scope="row">${h}</th><td>${S}</td>${s?`<td>${w}</td>`:""}</tr>`;b.innerHTML=`
      <h3 id="sheet-title" class="mono">${c(t.problem)}</h3>
      ${t.excluded?`<p class="flag">Excluded from the primary test: the circuit disagrees with exact classification on ${r(t.disagree_on)} of ${r(t.instances)} instances with decide on and ${r(t.disagree_off)} with decide off.</p>`:""}
      <div id="cutbars">${T(t)}</div>
      <div class="controls">
        <button type="button" id="play">Step through the cut</button>
        <button type="button" id="pause" disabled>Pause</button>
        <span id="playstate" class="label" aria-live="polite">ready</span>
      </div>
      <dl class="pair-list">
        <dt>Network and target</dt><dd>${c(t.network)}, <span class="mono">${c(t.target)}</span></dd>
        <dt>Threshold</dt><dd class="num">${t.threshold}</dd>
        <dt>Features and instances</dt><dd><span class="num">${t.features}</span> binary features, <span class="num">${r(t.instances)}</span> instances</dd>
        <dt>Call ratio, off over on</dt><dd class="num">${E($(t))}</dd>
        <dt>Saved summary</dt><dd class="mono">${c(t.source)}</dd>
      </dl>
      <div class="controls">
        <label>Compare with
          <select id="compare"><option value="">No comparison</option>${a.filter(h=>h.problem!==t.problem).map(h=>`<option value="${c(h.problem)}"${h.problem===g?" selected":""}>${c(h.problem)}</option>`).join("")}</select>
        </label>
        <button type="button" id="export" class="primary">Export ${s?"both problems":"this problem"}</button>
        <span id="export-status" class="label" aria-live="polite"></span>
      </div>
      <div class="compare scroll-region" role="region" aria-label="Evidence table" tabindex="0">
        <table>
          <thead><tr><th scope="col">Saved value</th><th scope="col" class="mono">${c(t.target)}</th>${s?`<th scope="col" class="mono">${c(s.target)}</th>`:""}</tr></thead>
          <tbody>
            ${u("Calls, decide on",r(t.calls_on),s&&r(s.calls_on))}
            ${u("Calls, decide off",r(t.calls_off),s&&r(s.calls_off))}
            ${u("Call ratio",E($(t)),s&&E($(s)))}
            ${u("NNF nodes, on and off",`${r(t.nodes_on)} and ${r(t.nodes_off)}`,s&&`${r(s.nodes_on)} and ${r(s.nodes_off)}`)}
            ${u("Models, on and off",`${r(t.models_on)} and ${r(t.models_off)}`,s&&`${r(s.models_on)} and ${r(s.models_off)}`)}
            ${u("Compile width, decide on",String(t.omega_t),s&&String(s.omega_t))}
            ${u("Disagreements, on and off",`${r(t.disagree_on)} and ${r(t.disagree_off)}`,s&&`${r(s.disagree_on)} and ${r(s.disagree_off)}`)}
          </tbody>
        </table>
      </div>`,C.querySelectorAll("[data-problem]").forEach(h=>h.setAttribute("aria-pressed",String(h.dataset.problem===f))),y.innerHTML=R(a,f),d(t),b.querySelector("#compare").addEventListener("change",h=>{g=h.target.value,_(),j()}),b.querySelector("#export").addEventListener("click",()=>{const h=[t,...s?[s]:[]],S=h.map(w=>({...w,ratio_off_over_on:Math.round($(w)*100)/100}));U(`decide-step-${h.map(w=>w.problem).join("-vs-")}.json`,{problems:S},e,["C1","C2","C4","C7","C8"]),b.querySelector("#export-status").textContent=`Exported ${S.length===1?"one problem":"two problems"} with the data hash and claim ids`})}function d(t){const s=b.querySelector("#play"),u=b.querySelector("#pause"),h=b.querySelector("#playstate"),S=b.querySelector("#cutbars");if(P.matches){s.hidden=!0,u.hidden=!0,h.textContent="final state shown";return}const w=6;x?.pause(),x=new H(w,700,M=>{const A=1-M/(w-1)*(1-t.calls_on/t.calls_off);S.innerHTML=T(t,A)},M=>{h.textContent=M,u.disabled=M!=="playing",s.textContent=M==="done"?"Replay the cut":"Step through the cut"}),s.addEventListener("click",()=>{s.textContent?.startsWith("Replay")&&x.reset(),x.play()}),u.addEventListener("click",()=>x.pause())}C.querySelectorAll("[data-problem]").forEach(t=>t.addEventListener("click",()=>{f=t.dataset.problem,g===f&&(g=""),_(),j()})),j()}async function N(){k.setAttribute("aria-busy","true"),k.textContent="Loading saved results",O.hidden=!0;try{const e=await D();if(!Array.isArray(e.cases)||e.cases.length===0)throw new Error("no cases");W(e),C.hidden=!1,C.setAttribute("data-ready",""),k.setAttribute("aria-busy","false"),k.textContent="Saved results loaded"}catch{k.setAttribute("aria-busy","false"),k.textContent="",O.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{N()});N();
