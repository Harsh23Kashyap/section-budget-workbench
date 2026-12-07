# Reproduction packaging correction

The first check of the public package found that run.py expected an ignored analysis directory to exist before writing its environment/timing metadata. The earlier fresh-directory test setup had explicitly created that directory.

The runner now creates the metadata directory itself. This packaging-only correction changes no source inputs, cohort arithmetic, planning grid or endpoint. A fresh directory with no precreated analysis folder now runs the study and independent checker successfully and reproduces study.json byte for byte. The original failure and pre-correction runner are retained in the private project evidence.
