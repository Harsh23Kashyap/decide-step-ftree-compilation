"""Fixed cohort rule: every win95pts and cpcs54 problem file except the development slice."""
import os

DEV_SLICE = frozenset({
    "Win95pts-AppOK.json", "Win95pts-CblPrtHrdwrOK.json", "Win95pts-DataFile.json",
    "cpcs54-var_0.json", "cpcs54-var_1.json",
})
PREFIXES = ("Win95pts-", "cpcs54-")


def evaluation_cohort(problems_dir):
    names = sorted(n for n in os.listdir(problems_dir) if n.endswith(".json") and n.startswith(PREFIXES))
    return [n for n in names if n not in DEV_SLICE]
