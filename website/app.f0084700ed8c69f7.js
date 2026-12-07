'use strict';
const $=id=>document.getElementById(id);
const source='https://doi.org/10.1187/cbe.15-02-0040';
let study=null,studyHash=null,currentCohort=3,currentSaved=0,lastPlan=null;
const views=['cohorts','planner','saved','methods'];
function view(id,focus=false){
  views.forEach(name=>{$(name).hidden=name!==id;const tab=$('tab-'+name);tab.setAttribute('aria-selected',name===id);tab.tabIndex=name===id?0:-1;});
  if(focus)$('tab-'+id).focus();
}
document.querySelectorAll('[data-tab]').forEach(tab=>{
  tab.onclick=()=>view(tab.dataset.tab);
  tab.onkeydown=e=>{const i=views.indexOf(tab.dataset.tab);if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const target=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4;view(views[target],true);}};
});
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>view(button.dataset.view,true));
function row(label,value){const el=document.createElement('div');el.className='row';const name=document.createElement('span'),number=document.createElement('strong');name.textContent=label;number.className='mono';number.textContent=value;el.append(name,number);return el;}
function bars(title,actual,control,max){
  const group=document.createElement('div');const h=document.createElement('h3');h.className='chart-heading';h.textContent=title;group.append(h);
  for(const [label,value,selected] of [['Selected cohort',actual,true],['Historical standard arrangement',control,false]]){
    const text=document.createElement('div');text.className='chart-label';text.textContent=label+': '+value+' min/week';const track=document.createElement('div');track.className='ruler';const bar=document.createElement('span');if(selected)bar.className='selected';bar.style.width=(value/max*100)+'%';track.append(bar);group.append(text,track);
  }
  const axis=document.createElement('div');axis.className='axis';for(const value of [0,max/2,max]){const t=document.createElement('span');t.textContent=value;axis.append(t);}group.append(axis);return group;
}
function showCohort(){
  currentCohort=Number($('cohort').value);const c=study.cohorts[currentCohort];
  $('cohort-title').textContent=c.year+' / '+c.mode+' format';
  $('preview-title').textContent='Saved cohort / '+c.year+' / '+c.enrolled+' students';
  $('preview-student').textContent=c.minutes_per_student_week;
  $('preview-instructor').textContent=c.modelled_instructor_minutes_week;
  $('preview-equation').textContent=c.sections+' section'+(c.sections===1?'':'s')+' × '+c.minutes_per_student_week+' minutes = '+c.modelled_instructor_minutes_week;
  const mean=c.enrolled/c.sections;
  $('cohort-rows').replaceChildren(row('Enrolled students',String(c.enrolled)),row('Separate sections',String(c.sections)),row('Mean enrolled students / section',Number.isInteger(mean)?String(mean):mean.toFixed(1)),row('Per student contact minutes / week',String(c.minutes_per_student_week)),row('Modelled instructor contact min/week',String(c.modelled_instructor_minutes_week)));
  $('time-chart').replaceChildren(bars('Per student contact time (min/week)',c.minutes_per_student_week,150,150),bars('Modelled instructor contact time (min/week)',c.modelled_instructor_minutes_week,150,450));
  $('cohort-export-status').textContent='';
}
function calculate(){
  const fields=['enrollment','capacity','budget'];const valid=fields.every(id=>$(id).value!==''&&$(id).validity.valid&&Number.isInteger(Number($(id).value)));
  fields.forEach(id=>$(id).setAttribute('aria-invalid',!valid));$('planner-error').hidden=valid;$('export-plan').disabled=!valid;
  if(!valid)return;
  const n=Number($('enrollment').value),capacity=Number($('capacity').value),budget=Number($('budget').value),sections=Math.ceil(n/capacity);
  const plans=[75,100,150].map(minutes=>({weekly_minutes:minutes,sections,instructor_minutes:sections*minutes,slack_minutes:budget-sections*minutes,feasible:sections*minutes<=budget}));
  const feasible=plans.filter(p=>p.feasible);const max=feasible.length?Math.max(...feasible.map(p=>p.weekly_minutes)):null;
  $('plan-summary').textContent=`${sections} section${sections===1?'':'s'} required. `+(max===null?'None of the three schedules fits this budget. Increase the budget or section capacity to recover.':`The longest contact schedule within this budget is ${max} minutes per student each week.`);
  $('plan-table').replaceChildren(...plans.map(p=>{const tr=document.createElement('tr');for(const value of [p.weekly_minutes,p.sections,p.instructor_minutes,p.feasible?`${p.slack_minutes} minutes spare`:`${-p.slack_minutes} minutes over`]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}tr.lastChild.className=p.feasible?'positive':'negative';return tr;}));
  lastPlan={mode:'browser_scenario',enrollment:n,capacity,budget,minimum_sections:sections,schedules:plans,assumptions:['Sections meet separately with one instructor.','Preparation, grading, recording, TA and transition time are excluded.','Feasibility is not an estimate of educational quality.']};$('plan-export-status').textContent='';
}
['enrollment','capacity','budget'].forEach(id=>$(id).oninput=calculate);
$('reset-plan').onclick=()=>{$('enrollment').value=111;$('capacity').value=50;$('budget').value=225;calculate();};
function showSaved(){
  currentSaved=Number($('saved-case').value);const p=study.plans[currentSaved];
  $('saved-title').textContent='Scenario '+p.case_id+' / '+(p.feasible?'within budget':'exceeds budget');
  $('saved-rows').replaceChildren(row('Enrolled students',String(p.enrollment)),row('Maximum students / section',String(p.capacity)),row('Minimum separate sections',String(p.minimum_sections)),row('Contact schedule (min/student/week)',String(p.weekly_minutes)),row('Instructor contact minutes / week',String(p.instructor_minutes)),row('Budget (instructor min/week)',String(p.budget)),row('Spare minutes (negative = over)',String(p.slack_minutes)),row('Matched 150-minute control',String(p.standard_control_minutes)+' min/week'));
  $('saved-export-status').textContent='';
}
function filterSaved(){
  const mode=$('feasibility').value;const options=[];
  study.plans.forEach((p,i)=>{if(mode==='all'||(mode==='yes')===p.feasible){const o=document.createElement('option');o.value=i;o.textContent=`${p.case_id} · ${p.enrollment} students / cap ${p.capacity} / ${p.weekly_minutes} min / budget ${p.budget}`;options.push(o);}});
  $('saved-case').replaceChildren(...options);$('saved-count').textContent=options.length+' saved scenarios in this view.';showSaved();
}
async function download(payload,name,status){
  try{const receipt={schema:'section-budget/v1',...payload,source,...(studyHash?{saved_study_file_sha256:studyHash}:{}),limitation:'Planning/accounting only; no student outcome estimate.'};const blob=new Blob([JSON.stringify(receipt,null,2)+'\n'],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$(status).textContent='JSON prepared for download. The SHA-256 identifies the complete saved study.json, not this new receipt file.';}catch{$(status).textContent='Export failed. Try again or use the saved study JSON link.';}
}
$('export-cohort').onclick=()=>download({mode:'saved_source_replay',cohort:study.cohorts[currentCohort],assumptions:study.assumptions},'section-budget-cohort.json','cohort-export-status');
$('export-plan').onclick=()=>download(lastPlan,'section-budget-plan.json','plan-export-status');
$('export-saved').onclick=()=>download({mode:'saved_scenario_replay',case:study.plans[currentSaved],assumptions:study.assumptions},'section-budget-case-'+study.plans[currentSaved].case_id+'.json','saved-export-status');
async function load(){
  $('loading').hidden=false;$('load-error').hidden=true;
  for(const id of ['cohort','saved-case','export-cohort','export-saved'])$(id).disabled=true;
  try{const response=await fetch('study.json');if(!response.ok)throw Error('HTTP '+response.status);const raw=await response.text();const d=JSON.parse(raw);
    if(!Array.isArray(d.cohorts)||d.cohorts.length!==5||!Array.isArray(d.plans)||d.plans.length!==525||!d.plans.every(p=>[p.case_id,p.enrollment,p.capacity,p.weekly_minutes,p.budget,p.minimum_sections,p.instructor_minutes,p.slack_minutes].every(Number.isInteger)&&typeof p.feasible==='boolean'&&p.capacity>0&&p.minimum_sections===Math.ceil(p.enrollment/p.capacity)&&p.instructor_minutes===p.minimum_sections*p.weekly_minutes&&p.feasible===(p.instructor_minutes<=p.budget)))throw Error('Invalid saved study');
    study=d;try{const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));studyHash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');}catch{studyHash=null;}
    $('cohort').replaceChildren(...study.cohorts.map((c,i)=>{const o=document.createElement('option');o.value=i;o.textContent=c.year+' · '+c.mode;return o;}));$('cohort').value=3;showCohort();filterSaved();for(const id of ['cohort','saved-case','export-cohort','export-saved'])$(id).disabled=false;
  }catch{$('load-error').hidden=false;}finally{$('loading').hidden=true;}
}
$('open-selected-plan').onclick=()=>{if(study)$('enrollment').value=study.cohorts[currentCohort].enrolled;calculate();view('planner',true);};
$('cohort').onchange=showCohort;$('feasibility').onchange=()=>{if(study)filterSaved();};$('saved-case').onchange=showSaved;$('retry').onclick=load;
function syncHash(){if(location.hash==='#methods')view('methods');else if(location.hash==='')view('cohorts');}
window.addEventListener('hashchange',syncHash);
syncHash();
calculate();load();
