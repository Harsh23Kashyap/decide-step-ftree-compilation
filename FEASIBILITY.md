# Feasibility

Checked 2026-12-01 on this laptop (Apple silicon, macOS 26.6).

## Tools

- uv 0.11.31; CPython 3.12.13 (uv-managed).
- Java: OpenJDK 25.0.4 (Corretto), used by jpype to load the bundled SamIam library.
- Python packages, pinned in `environment/pyproject.toml` and locked in `environment/uv.lock` (sha256 f594342972b4bbbdf64e64759f1e0ab05bb858b6d16e23f951f91d07ca99a626): numpy 2.2.6, networkx 3.4.2, jpype1 1.6.0, pyparsing 3.2.3, pgmpy 1.0.0, pytest 8.3.5. pgmpy pulls in torch; the compiler run stubs torch, klay, tqdm and graphviz because they are used only at debug level above 0.
- Environment size: 892 MB in `environment/.venv`.

## Install commands used

```
cd environment && uv lock && uv sync
```

## Pinned inputs

- bnc2d at commit e10f10feda922429b2f34b0ff715e1390fbd04c0, copied to `private/bnc2d` (no license, private only).
- `lib/inflib.jar` sha256 c94b401d1825c573dfbc5113f67d9ba02ea1a5dd0cbe642a61a9903a15512cac.
- `networks/binarynetworks/Win95pts.net` sha256 59f09a13ee492327acf569771ead8d0f28cc4c6bbeb3a1f7b6307662f8a12740.
- `networks/cpcs54.net` sha256 4f165c1fd08541ea1d47b25bc0bdf0edad96efff46214ed04c9bf480e5a3fce5.
- The 45 win95pts and cpcs54 problem files: sha256 of their sorted sha256 list is 355a85ed6865280f66a66574142bc088681b5a9fae308d9c53c7aa5fc033569c.

## Preflight

- Development runs, 29 compiles in all: win95pts compiles took 0.44 to 10.40 s wall time (17 compiles) and cpcs54 compiles 0.35 to 5.64 s (12 compiles), counted from compiler start, so JVM start sits outside these figures.
- The exact classifier in `src/bnc_exact.py` takes 0.02 s for win95pts with 16 features.
- Unit tests: 5 of 5 passed (`results/tests-pre-seal.log`).
- Jointree nondeterminism: the same win95pts problem gave 712 NNF nodes in 3 separate processes and 625 in 2, with Python's `random` seeded and `PYTHONHASHSEED=0`. The varying part sits in the SamIam Java library. The paired design shares one jointree per problem between arms for this reason.
- Estimated evaluation cost: 40 problems by 2 arms by 2 threshold modes, about 160 compiles of under 10 s each, so under 30 minutes. Not measured yet.
