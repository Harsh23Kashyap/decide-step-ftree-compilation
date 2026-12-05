"""Clean rerun of the sealed evaluation into a new directory, bytecode and caches off.

Usage (from the toolkit, under the heavy lock):
  python3 -m prt heavy -- <pkg>/environment/.venv/bin/python -B <pkg>/scripts/rerun_clean.py <file|0.5>
Same locked venv, same private runner and cohort as run_eval.py; output goes to results/rerun-<mode>/,
which must not exist. The child processes get PYTHONDONTWRITEBYTECODE=1 and no inherited caches.
"""
import os
import sys
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "../../toolkit")
sys.path.insert(0, os.path.join(PKG, "src"))
from prt import integrity  # noqa: E402
import cohort  # noqa: E402

PRIVATE_RUNNER = os.path.join(PKG, "private", "run_compiler.py")
REPO = os.path.join(PKG, "private", "bnc2d")
PYTHON = os.path.join(PKG, "environment", ".venv", "bin", "python")


def main(mode):
    if mode not in ("file", "0.5"):
        raise SystemExit("threshold mode must be 'file' or '0.5'")
    problems = integrity.check_seal(PKG)
    if problems:
        raise SystemExit(f"seal check failed: {problems}")
    run_dir = os.path.join(PKG, "results", f"rerun-{mode}")
    os.makedirs(run_dir)
    progress = os.path.join(run_dir, "progress.jsonl")
    for prob in cohort.evaluation_cohort(os.path.join(REPO, "problems")):
        receipt = os.path.join(run_dir, "receipts", prob.replace(".json", ".json.gz"))
        os.makedirs(os.path.dirname(receipt), exist_ok=True)
        env = {"PATH": os.environ.get("PATH", ""), "HOME": os.environ.get("HOME", ""), "PYTHONHASHSEED": "0",
               "PYTHONDONTWRITEBYTECODE": "1", "PYTHONPYCACHEPREFIX": os.path.join(run_dir, "no-pycache")}
        t0 = time.time()
        r = integrity.run_with_receipt([PYTHON, "-B", PRIVATE_RUNNER, os.path.join(run_dir, "out"), mode, "both",
                                        os.path.join("problems", prob)],
                                       receipt, cwd=REPO, timeout=1800, env=env,
                                       inputs=[os.path.join(REPO, "problems", prob)])
        integrity.append_progress(progress, {"problem": prob, "returncode": r["returncode"],
                                             "timed_out": r["timed_out"], "seconds": round(time.time() - t0, 3)})


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "")
