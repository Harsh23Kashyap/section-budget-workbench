# Section Budget: prospective bounded study

Registered 7 December 2026 before running the input calculations or planning
census. The paper and inputs have been read, so the hypothesis is source-informed.
This is aggregate time-accounting reproduction and a constrained planning
extension. It is not a replication of student outcomes or a new educational trial.

Question: under the paper's section arrangement, how do per-student contact
minutes differ from modelled total instructor contact minutes, and what changes
when enrollment and section capacity are held constant across formats?

Frozen cohort: all five Table1 rows. Primary endpoints are exact modelled
instructor minutes per week (sections×minutes) and mean enrolled students per
section (enrolled/sections). Baseline is the table's standard 150-minute format.
No participant exclusions or exam-score data will be reconstructed.

Extension/control: hold enrollment and maximum section capacity fixed for each
comparison, use the minimum number of sections required, and compare the75,
100 and150 minute schedules against the same instructor-minute budget. Census
uses exactly the arrays in inputs.json; this is525 planning records. Baseline
planner uses the simple ceil(N/capacity) bound. An independent brute-force
section-count checker must agree on every minimum and every feasibility label.
Primary registered decision: report the historical accounting and whether the
matched comparison changes interpretation; do not optimize any learning metric.

Hypothesis: reduced per-student contact can coexist with increased total
instructor contact when section counts change. A matched capacity control will
separate section-count changes from weekly per-student time. This is arithmetic
under explicit assumptions, not evidence that a format improves outcomes.

No seeds, trained models, confidence intervals, inferential statistics or external
data. Stop after all five source records and525 planning records. Independent
validation must reconstruct source arithmetic, census denominators and boundary
cases, and reject a planted error. Repeat in a clean directory with the same
environment. Freeze protocol and inputs before scoring. Preserve every first
failure; any substantive amendment must be recorded rather than replacing it.

Positive result: the hypothesized accounting coexistence is demonstrated in
the frozen source rows and the matched control is reproducible. Negative result:
no such coexistence or an incorrect assumption is found; show it. Inconclusive:
input units cannot support the inference; retain only labelled planning scenarios.

The application must open a saved cohort, compare actual section accounting with
the matched control, let a user inspect a feasible/infeasible budget plan, and
export assumptions, inputs, units and source identifiers. Saved-study replay and
browser scenario calculations must remain distinct. No enrollee-level data,
intervention recommendation or causal outcome estimate will be published.
