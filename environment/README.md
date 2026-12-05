# Environment setup on a fresh machine

1. Install uv (free) and a Java runtime, version 17 or newer (OpenJDK 25.0.4 was used here).
2. From this folder: `uv sync`. This installs the pinned packages from `uv.lock` into `.venv`.
3. Fetch the paper's code: `git clone https://github.com/victorzhangyf/bnc2d && git -C bnc2d checkout e10f10feda922429b2f34b0ff715e1390fbd04c0`, then place it at `private/bnc2d`. The repository has no license, so it stays out of any public copy of this package.
4. Check the inputs against the sha256 values in `FEASIBILITY.md`.
5. Run the tests: `.venv/bin/python -m pytest -q ../tests`.

No credentials, network services or GPU are needed. The compiler starts a JVM through jpype and reads `lib/inflib.jar` from the bnc2d folder, so runs start with `private/bnc2d` as the working directory.
