# Section Budget

An independent application based on the course arrangements reported in
[Gross, Pietri, Anderson, Moyano-Camihort and Graham (2015)](https://doi.org/10.1187/cbe.15-02-0040).
It separates weekly contact time per student from modelled contact time across
instructor-led sections, then introduces a matched enrollment/capacity control.

The source's two flipped arrangements imply 225 and 200 instructor contact
minutes per week under a separate-section, same-instructor assumption, while
students attend for 75 and 100 minutes. The historical standard arrangements
have one section at 150 minutes. The matched control demonstrates why comparisons
with different section counts answer a different resource question.

This is aggregate accounting and an authored planning model. It does not reproduce
or estimate the paper's exam-score results. The selected paper is from 2015, not
recent work. Missing supplement and participant-level data remain explicit.

## Reproduce

Python 3.10+ and its standard library; no model, package installation or paid API.

```sh
python3 run.py
python3 check.py
python3 build.py
python3 -m http.server 62519 --bind 127.0.0.1 --directory website
```

The runner reads the five source rows and the frozen planning arrays in inputs.json.
It writes 525 scenarios. The separate checker reconstructs every source field,
minimum section count, time total and feasibility decision, and rejects three
planted corruptions. A same-environment fresh-directory run matched saved results
byte for byte. No fresh-environment scientific rerun or external review is claimed.

The committed website replays results/study.json. If intentionally updating the
saved study, preserve the old run before copying new results/study.json and
results/independent-check.json into website/. build.py fingerprints the script
and writes its integrity hash; it does not run the study.

## Use the application

- Select a published cohort and compare per-student versus modelled instructor time.
- Carry the selected enrollment into a matched capacity/budget planner.
- Inspect feasible and infeasible schedules with units and assumptions visible.
- Browse all 525 saved scenarios, including 339 within budget and 186 outside it.
- Export a source cohort, a live browser plan, or an exact saved scenario.

The exported SHA-256 identifies the complete saved study.json file. An exported
receipt is a new JSON document and has a different whole-file hash.

## Limits and attribution

Only public aggregate facts are used. The paper and figures are linked, not
redistributed. Original article license: CC BY-NC-SA 3.0. No participant-level
data or upstream implementation was copied. All new planning scenarios are
authored and are not actual classroom observations. No causal benefit, MS advising
opening, collaboration or endorsement by the original authors is implied.

See FINDINGS.md, PROTOCOL.md, READING.md and QUALITY.md for scope and evidence.
No outreach has been sent.
