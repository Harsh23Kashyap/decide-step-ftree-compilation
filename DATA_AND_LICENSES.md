# Data and licenses

| Item | Source | Version | License | Where it is used |
|---|---|---|---|---|
| Our code (`src/`, `scripts/`, `tests/`, `validate/`, `website/`) | this project | n/a | MIT (`LICENSE`) | public |
| Paper, Zhang and Darwiche | https://arxiv.org/abs/2603.14594v1 | v1 | arXiv non-exclusive distribution license | read only; not redistributed |
| bnc2d (paper's code, with `lib/inflib.jar` and the problem and network files) | https://github.com/victorzhangyf/bnc2d | commit e10f10feda922429b2f34b0ff715e1390fbd04c0 | no license file found | `private/` only; none copied into public files |
| win95pts and cpcs54 networks and the 277 problem files | shipped inside bnc2d | same commit | no license notice in the repository | read from `private/bnc2d`; public files keep only problem names and our computed counts |
| pgmpy | PyPI | 1.0.0 | MIT | environment |
| numpy | PyPI | 2.2.6 | BSD-3-Clause | environment, `src/bnc_exact.py` |
| networkx | PyPI | 3.4.2 | BSD-3-Clause | environment |
| jpype1 | PyPI | 1.6.0 | Apache-2.0 | environment (bnc2d starts a JVM) |
| pytest | PyPI | 8.3.5 | MIT | tests |
| pyparsing | PyPI | 3.2.3 | MIT | environment |
| Vite, TypeScript | npm | `website/package.json` | MIT, Apache-2.0 | site build only, not shipped in `dist/` |

`results/` holds our own run outputs. Each receipt stores the command, working directory, exit code, input hash and the stdout of the authors' compiler on one problem: counts, widths and timings, not the authors' code. The command and working directory are absolute paths on the machine that ran it.
