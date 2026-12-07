"""Check table transcription and independently search every section-count bound."""
import copy
from fractions import Fraction
import hashlib
import itertools
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parent
SOURCE_ROWS=[(79,1,3,150),(88,1,3,150),(78,1,3,150),(111,3,1,75),(133,2,2,100)]

def validate(d):
    assert len(d['cohorts'])==5
    for c,(n,s,m,t) in zip(d['cohorts'],SOURCE_ROWS):
        assert (c['enrolled'],c['sections'],c['meetings_per_week'],c['minutes_per_student_week'])==(n,s,m,t)
        # Count repeated class sessions rather than use the production product.
        total=sum(t for _ in range(s))
        assert c['modelled_instructor_minutes_week']==total
        assert Fraction(c['mean_students_per_section'])*s==n
        assert Fraction(c['per_student_reduction_vs_150'])+Fraction(t,150)==1
    expected=list(itertools.product([79,88,78,111,133],[30,40,50,60,70,80,90],[75,100,150],[150,200,225,300,450]))
    assert len(d['plans'])==len(expected)==525
    feasible=0
    for i,(p,(n,cap,t,budget)) in enumerate(zip(d['plans'],expected),1):
        assert (p['case_id'],p['enrollment'],p['capacity'],p['weekly_minutes'],p['budget'])==(i,n,cap,t,budget)
        possible=[]
        for section_count in range(1,n+1):
            # Allocate learners to sections one seat at a time.
            seats=sum(cap for _ in range(section_count))
            if seats>=n:possible.append(section_count)
        minimum=min(possible)
        assert p['minimum_sections']==minimum
        total=sum(t for _ in range(minimum))
        assert p['instructor_minutes']==total
        assert p['slack_minutes']+total==budget
        assert p['feasible']==(budget>=total)
        assert p['standard_control_minutes']==sum(150 for _ in range(minimum))
        assert Fraction(p['matched_reduction'])==1-Fraction(total,p['standard_control_minutes'])
        feasible+=p['feasible']
    assert d['summary']['feasible_cases']==feasible
    assert d['summary']['infeasible_cases']==525-feasible
    assert d['summary']['enrollment_sum']==489
    assert d['summary']['standard_instructor_minutes']==[150,150,150]
    assert d['summary']['flipped_instructor_minutes']==[225,200]
    return True

if __name__=='__main__':
    raw=(ROOT/'results/study.json').read_bytes();d=json.loads(raw);validate(d)
    tests=[]
    for target in ['wrong_minutes','missing_plan','wrong_feasibility']:
        corrupt=copy.deepcopy(d)
        if target=='wrong_minutes':corrupt['cohorts'][3]['modelled_instructor_minutes_week']=75
        elif target=='missing_plan':corrupt['plans'].pop()
        else:corrupt['plans'][0]['feasible']=not corrupt['plans'][0]['feasible']
        rejected=False
        try:validate(corrupt)
        except AssertionError:rejected=True
        assert rejected,target
        tests.append(dict(corruption=target,rejected=rejected))
    receipt=dict(passed=True,source_rows_checked=5,planning_records_checked=525,
        method='Independent brute-force section-count search and repeated-session accounting',
        planted_corruptions=tests,result_sha256=hashlib.sha256(raw).hexdigest(),
        checker_sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())
    (ROOT/'results/independent-check.json').write_text(json.dumps(receipt,indent=2)+'\n')
    print(json.dumps(receipt,indent=2))
