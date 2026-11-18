import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProgramScorecard, buildProgramProgressionGuidance } from '../src/utils/trainingPrograms.ts';
const day = {id:'d',name:'Upper A',dayOfWeek:1,exercises:[{id:'e',name:'Bench Press',sets:3,minReps:8,maxReps:12}]};
const program={id:'p',name:'Plan',days:[day,{...day,id:'d2',name:'Lower',dayOfWeek:4}]};
const workout=(date,type='Upper A',sets=[],createdAt=date)=>({id:createdAt,date,type,createdAt,updatedAt:createdAt,exercises:[{id:'e',name:'Bench Press',sets}]});

test('scorecard matches both weekday and day name and counts each date only once',()=>{
  const sessions=[workout('2026-11-16'),workout('2026-11-16',' upper a '),workout('2026-11-17'),workout('2026-11-19','Lower'),workout('2026-11-19','Upper A'),workout('2026-11-23')];
  const result=buildProgramScorecard(program,sessions,'2026-11-22');
  assert.deepEqual(result.thisWeek,{scheduled:2,completed:2,percent:100});
  assert.deepEqual(result.lastFourWeeks,{scheduled:8,completed:2,percent:25});
  assert.equal(buildProgramScorecard(program,sessions,'2026-11-16').thisWeek.scheduled,1);
});
test('calendar windows include the first day and exclude tomorrow across a DST boundary',()=>{
  const sessions=[workout('2026-10-26'),workout('2026-10-25','Lower'),workout('2026-11-23')];
  assert.equal(buildProgramScorecard(program,sessions,'2026-11-22').lastFourWeeks.completed,1);
  assert.deepEqual(buildProgramScorecard({...program,days:[]},sessions,'2026-11-22').thisWeek,{scheduled:0,completed:0,percent:0});
});
test('progression uses the latest matching workout, ignores warmups and form work, and keeps original history order',()=>{
  const older=workout('2026-11-09','Upper A',[{reps:12,weightLbs:150}]);
  const newer=workout('2026-11-16',' upper   A ',[{reps:20,weightLbs:200,isWarmup:true},{reps:20,weightLbs:200,formFocus:true},{reps:10,weightLbs:100}]);
  const sessions=[older,newer];
  assert.deepEqual(buildProgramProgressionGuidance(day,sessions),[{exercise:'Bench Press',recommendation:'Repeat 100 lb and aim for 11 reps.'}]);
  assert.equal(sessions[0],older);
});
test('same-date progression uses createdAt, and the rep ceiling advances load',()=>{
  const sessions=[workout('2026-11-16','Upper A',[{reps:8,weightLbs:100}],'2026-11-16T10:00:00Z'),workout('2026-11-16','Upper A',[{reps:12,weightLbs:100}],'2026-11-16T18:00:00Z')];
  assert.equal(buildProgramProgressionGuidance(day,sessions)[0].recommendation,'Add 5 lb and aim for 8 reps.');
});
test('bodyweight guidance and missing comparable sets retain the build-41 branches',()=>{
  assert.equal(buildProgramProgressionGuidance(day,[workout('2026-11-16','Upper A',[{reps:9,isBodyweight:true}])])[0].recommendation,'Keep bodyweight and aim for 10 reps.');
  assert.equal(buildProgramProgressionGuidance(day,[workout('2026-11-16','Upper A',[{reps:12,isBodyweight:true}])])[0].recommendation,'Add a small challenge or slow the tempo, then return to 8 reps.');
  assert.equal(buildProgramProgressionGuidance(day,[workout('2026-11-16','Upper A',[{reps:12,isWarmup:true}]),workout('2026-11-09','Upper A',[{reps:12,weightLbs:100}])])[0].recommendation,'Start conservatively and work within 8-12 reps.');
  assert.equal(buildProgramProgressionGuidance(day,[workout('2026-11-16','Upper A',[{reps:9}])])[0].recommendation,'Choose a manageable load and work within 8-12 reps.');
});
