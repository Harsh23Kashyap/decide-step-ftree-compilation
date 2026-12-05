# Paper selection: Adnan Darwiche (UCLA)

Checked 2026-12-01. Speed-first rule for this package: at most 2 candidates, take the first that passes the feasibility gate. Both candidates come from the arXiv author listing (export.arxiv.org query `au:Adnan_Darwiche`, newest first), restricted to knowledge compilation and explainable AI. Candidate A was checked first and failed; candidate B passed.

## Candidate A: Circuit Representations of Random Forests with Applications to XAI

- Venue and year: to appear in the 4th World Conference on eXplainable Artificial Intelligence (XAI 2026), per the arXiv comment
- Authors: Chunxi Ji, Adnan Darwiche (second of 2)
- Open access: https://arxiv.org/abs/2602.08362 (v2)
- Code: no code URL anywhere in the arXiv source (main.tex searched for "github", "\url", "available"). The paper says only "We used a Python implementation of our algorithms".
- Data: UCI Machine Learning Repository and Penn Machine Learning Benchmarks (public); forests trained with WEKA through python-weka-wrapper3, which needs a Java runtime and WEKA.
- Feasibility gate:
  - authorship: pass (Darwiche is a named author; UCLA affiliation in the source)
  - access: pass (arXiv)
  - artifact: fail (no released code; the sorting-network compiler, the Apply algorithm and the explanation enumerators would all need reimplementing)
  - data: pass
  - compute fit: unclear (largest reported compile 323.9 s for 1000 trees on a Xeon; WEKA setup adds a Java toolchain)
  - scale: unclear
- Substance (out of 100): scientific value 24/30, centrality 22/25, headroom 15/20, scale invariance 10/15, application and fit 7/10, total 78. Not chosen: the artifact gate fails.

## Candidate B: Scaling the Explanation of Multi-Class Bayesian Network Classifiers

- Venue and year: to appear in the 4th World Conference on Explainable Artificial Intelligence (XAI 2026), per the arXiv comment
- Authors: Yaofang Zhang, Adnan Darwiche (second of 2), both "Department of Computer Science, University of California, Los Angeles" in the paper source
- Open access: https://arxiv.org/abs/2603.14594 (v1)
- Code: https://github.com/victorzhangyf/bnc2d, commit e10f10feda922429b2f34b0ff715e1390fbd04c0 (2026-05-06). Linked from the paper footnote. No LICENSE file in the repository (tree checked by shallow clone) and no license field in pyproject.toml, so the code is unlicensed: it stays in private/ and the public files reimplement the mechanism. It bundles lib/inflib.jar (SamIam inference library, no license notice found in the jar listing) and uses it through jpype for jointree construction.
- Data: the 277 problem files in the repository's problems/ folder (network, target, feature set, threshold) over the public Bayesian networks win95pts, cpcs54, andes, tcc4e and emdec6g, which ship in networks/. The paper counts 554 problems, two thresholds per network, target and feature set; how the second threshold maps onto the 277 files is an open question.
- Dependencies: Python 3.11+, pip packages pgmpy, numpy, networkx, jpype1, plus a Java runtime (Corretto 25 is installed on this laptop, free). The ground-truth check in the repo needs the ACE binary (Linux build only), so the check against brute force has to be reimplemented with pgmpy.
- Feasibility gate:
  - authorship: pass
  - access: pass (arXiv, source bundle read)
  - artifact: pass, private only (Python code released, unlicensed)
  - data: pass (networks and problem files public in the repo)
  - compute fit: pass on the small networks, estimated. win95pts has 16 binary features (65,536 instances) and cpcs54 has 13; brute-force verification at that size is a single joint factor with 2^17 entries or less. The paper's single reported compile times on andes range from 12 s to 1,936 s on a Xeon, so andes stays out of the primary run. The estimate of under 15 minutes per pass for the 33 win95pts plus 12 cpcs54 problems is not measured yet (unrun).
  - scale: pass. Table 2 (compilation width) and the class-formula correctness check are structural results that do not depend on machine speed, and win95pts and cpcs54 are two of the three networks in Table 2.
- Result to reproduce: Table 2, the average compilation width over targets (17.1 for win95pts, 18.1 for cpcs54, against brute-force widths 25 and 27), together with a check that every compiled class formula matches brute-force classification of all feature instances. The cactus-plot timing result (492 of 554 problems solved against 166 of 554 for the baseline, 4-hour limit) is a wall-clock claim and is not reproduced.
- Substance (out of 100): scientific value 22/30, centrality 23/25, headroom 15/20, scale invariance 13/15, application and fit 8/10, total 81.

## Chosen paper

Chosen paper: Candidate B, "Scaling the Explanation of Multi-Class Bayesian Network Classifiers" (Zhang and Darwiche, arXiv 2603.14594v1). It is the first candidate that passes the gate: Python code with pip dependencies, public networks, and a primary result (compilation width plus formula correctness on win95pts and cpcs54) that does not rest on timing. Candidate A has the higher scientific value score but no released code.
