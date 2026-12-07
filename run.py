"""Reproduce aggregate contact-time accounting and enumerate planning controls."""
from fractions import Fraction
import hashlib
import itertools
import json
from pathlib import Path
import platform
import sys
import time

ROOT=Path(__file__).resolve().parent

def main():
    start=time.perf_counter();inputs=json.loads((ROOT/'inputs.json').read_text())
    cohorts=[]
    for c in inputs['cohorts']:
        cohorts.append({**c,'modelled_instructor_minutes_week':c['sections']*c['minutes_per_student_week'],
            'mean_students_per_section':str(Fraction(c['enrolled'],c['sections'])),
            'per_student_reduction_vs_150':str(Fraction(150-c['minutes_per_student_week'],150))})
    plans=[]
    combinations=itertools.product(inputs['planning_enrollments'],inputs['planning_capacities'],
        inputs['planning_weekly_minutes'],inputs['planning_instructor_budgets'])
    for n,capacity,minutes,budget in combinations:
        sections=(n+capacity-1)//capacity
        plans.append(dict(case_id=len(plans)+1,enrollment=n,capacity=capacity,weekly_minutes=minutes,
            budget=budget,minimum_sections=sections,instructor_minutes=sections*minutes,
            slack_minutes=budget-sections*minutes,feasible=sections*minutes<=budget,
            standard_control_minutes=sections*150,
            matched_reduction=str(Fraction(150-minutes,150))))
    summary=dict(cohorts=len(cohorts),planning_cases=len(plans),enrollment_sum=sum(c['enrolled'] for c in cohorts),
        standard_instructor_minutes=[c['modelled_instructor_minutes_week'] for c in cohorts if c['mode']=='standard'],
        flipped_instructor_minutes=[c['modelled_instructor_minutes_week'] for c in cohorts if c['mode']=='flipped'],
        feasible_cases=sum(p['feasible'] for p in plans),infeasible_cases=sum(not p['feasible'] for p in plans))
    result=dict(scope='Five historical aggregate source rows plus authored planning scenarios; no student outcome reanalysis',
        source=inputs['source'],assumptions=inputs['assumptions'],summary=summary,cohorts=cohorts,plans=plans)
    (ROOT/'results').mkdir(exist_ok=True)
    raw=(json.dumps(result,indent=2)+'\n').encode();(ROOT/'results/study.json').write_bytes(raw)
    metadata=dict(python=sys.version,platform=platform.platform(),elapsed_seconds=time.perf_counter()-start,
        input_sha256=hashlib.sha256((ROOT/'inputs.json').read_bytes()).hexdigest(),
        protocol_sha256=hashlib.sha256((ROOT/'PROTOCOL.md').read_bytes()).hexdigest(),
        runner_sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),result_sha256=hashlib.sha256(raw).hexdigest())
    (ROOT/'analysis').mkdir(exist_ok=True)
    (ROOT/'analysis/run-metadata.json').write_text(json.dumps(metadata,indent=2)+'\n')
    print(json.dumps(summary,indent=2))

if __name__=='__main__':main()
