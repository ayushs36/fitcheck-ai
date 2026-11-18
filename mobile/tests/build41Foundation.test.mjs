import { test } from 'node:test';
import assert from 'node:assert/strict';
import { programTemplates, createProgramFromTemplate, createCustomTrainingProgram, saveTrainingProgram, setActiveTrainingProgram, activeTrainingProgram, workoutDraftFromProgramDay, nextProgramDay } from '../src/utils/trainingPrograms.ts';
import { exerciseAlternatives } from '../src/utils/exerciseAlternatives.ts';
import { exerciseCueKey, saveExerciseCue } from '../src/utils/exerciseCues.ts';
import { dailyCompletionSummary } from '../src/utils/dailyCompletion.ts';
import { buildWarmupLoads, buildPlateBreakdown } from '../src/utils/liftingTools.ts';
import { trainingCsv } from '../src/utils/trainingExport.ts';
import { isUserSettings } from '../src/storage/validateRecords.ts';

const baseline = () => ({unitSystem:'imperial',defaultGoal:'maintain'});
test('all five decoded templates instantiate valid independent account settings',()=>{
  assert.deepEqual(programTemplates.map(p=>p.name),['Full Body 2-Day','Full Body','Upper / Lower','Dumbbell Full Body','Push / Pull / Legs']);
  for(const template of programTemplates){
    const first=createProgramFromTemplate(template),second=createProgramFromTemplate(template);
    assert.equal(isUserSettings(saveTrainingProgram(baseline(),first)),true);
    assert.notEqual(first.id,second.id);
    first.days[0].exercises[0].sets=19;
    assert.notEqual(second.days[0].exercises[0].sets,19);
    assert.notEqual(template.days[0].exercises[0].sets,19);
  }
});
test('saving and switching programs preserve other settings and leave one active',()=>{
  const first=createProgramFromTemplate(programTemplates[0]);
  const original={...baseline(),stepTarget:7500};
  const one=saveTrainingProgram(original,first);
  const second=createProgramFromTemplate(programTemplates[1]);
  const two=saveTrainingProgram(one,second);
  assert.equal(activeTrainingProgram(two).id,second.id);
  assert.equal(two.trainingPrograms.filter(p=>p.active).length,1);
  const switched=setActiveTrainingProgram(two,first.id);
  assert.equal(activeTrainingProgram(switched).id,first.id);
  assert.equal(switched.stepTarget,7500);
  assert.equal(activeTrainingProgram(two).id,second.id);
  assert.equal(original.trainingPrograms,undefined);
  assert.throws(()=>setActiveTrainingProgram(two,'another-account-program'),/not available/);
});
test('program limits allow editing at capacity but reject an additional program',()=>{
  const programs=Array.from({length:20},(_,i)=>({...createProgramFromTemplate(programTemplates[0]),id:`p-${i}`}));
  const settings={...baseline(),trainingPrograms:programs};
  assert.equal(saveTrainingProgram(settings,programs[5]).trainingPrograms.length,20);
  assert.throws(()=>saveTrainingProgram(settings,createProgramFromTemplate(programTemplates[0])),/unused program/);
});
test('custom days retain bodyweight targets and use distinct weekdays',()=>{
  const program=createCustomTrainingProgram('  Home  ',[{name:' Pull ',dayOfWeek:0,exercises:[{name:' Pull-up ',sets:3,minReps:5,maxReps:8,targetRir:1,isBodyweight:true,startingWeightLbs:100}]}]);
  assert.equal(program.name,'Home');
  assert.equal(program.days[0].exercises[0].startingWeightLbs,undefined);
  const draft=workoutDraftFromProgramDay(program.days[0]);
  assert.equal(draft.type,'Pull');
  assert.equal(draft.exercises[0].sets.length,3);
  assert.equal(draft.exercises[0].sets[0].weightLbs,'');
  assert.equal(draft.exercises[0].sets[0].reps,'5');
  assert.equal(draft.exercises[0].sets[0].rir,'1');
  assert.throws(()=>createCustomTrainingProgram('Bad',[{name:'A',dayOfWeek:1,exerciseNames:['Squat']},{name:'B',dayOfWeek:1,exerciseNames:['Row']}]),/different calendar day/);
});
test('upcoming day includes today and wraps Sunday to the following week',()=>{
  const program=createProgramFromTemplate(programTemplates[0]);
  assert.equal(nextProgramDay(program,1).dayOfWeek,1);
  assert.equal(nextProgramDay(program,2).dayOfWeek,4);
  assert.equal(nextProgramDay(program,5).dayOfWeek,1);
  assert.equal(nextProgramDay(program,0).dayOfWeek,1);
});
test('extended settings survive a backup JSON round trip and reject corrupt account data',()=>{
  const settings={...saveTrainingProgram(baseline(),createProgramFromTemplate(programTemplates[0])),goalEndDate:'2027-01-31',exerciseCues:[{key:'squat',name:'Squat',text:'Brace'}],reminders:{dailyLogEnabled:true,weeklyReviewEnabled:false,dailyReminderHour:20},homeWidgetHintDismissed:true};
  assert.equal(isUserSettings(JSON.parse(JSON.stringify(settings))),true);
  for(const patch of [{goalEndDate:'2027-02-30'},{activeTrainingProgramId:'missing'},{exerciseCues:[...settings.exerciseCues,...settings.exerciseCues]},{reminders:{...settings.reminders,dailyReminderHour:24}}])assert.equal(isUserSettings({...settings,...patch}),false);
  const duplicate=structuredClone(settings);duplicate.trainingPrograms[0].days[1].dayOfWeek=duplicate.trainingPrograms[0].days[0].dayOfWeek;
  assert.equal(isUserSettings(duplicate),false);
  assert.equal(isUserSettings(baseline()),true);
});
test('exercise alternatives normalize names and fall back to the muscle group',()=>{
  assert.deepEqual(exerciseAlternatives('  BENCH   PRESS '),['Dumbbell Bench Press','Push-up','Chest Press Machine']);
  assert.deepEqual(exerciseAlternatives('Cable Curl','biceps'),['Dumbbell Curl','Hammer Curl']);
  assert.deepEqual(exerciseAlternatives('Unknown'),[]);
});
test('cue updates are immutable and replacing an existing cue works at capacity',()=>{
  assert.equal(exerciseCueKey('  Bench  PRESS '),'bench press');
  const cues=Array.from({length:100},(_,i)=>({key:`x${i}`,name:`Exercise ${i}`,text:'Old'}));
  const result=saveExerciseCue(cues,{key:'x2',name:' Exercise 2 ',text:'  New cue  '});
  assert.equal(result.length,100);assert.equal(result.at(-1).text,'New cue');assert.equal(cues[2].text,'Old');
  assert.throws(()=>saveExerciseCue(cues,{key:'new',name:'New',text:'Cue'}),/unused cue/);
  assert.throws(()=>saveExerciseCue([],{key:'x',name:'X',text:'x'.repeat(181)}),/180/);
});
test('daily completion counts explicit zero and ignores blank fields',()=>{
  const result=dailyCompletionSummary({weightLbs:' ',calories:'0',proteinGrams:'100',steps:''});
  assert.equal(result.completed,2);assert.equal(result.total,4);
  assert.deepEqual(result.items.map(i=>i.key),['weightLbs','calories','proteinGrams','steps']);
});
test('warmups respect bar minimum, round to available increments, deduplicate, and exclude working load',()=>{
  assert.deepEqual(buildWarmupLoads(100,45,5),[45,50,70,85]);
  assert.deepEqual(buildWarmupLoads(50,45,5),[45]);
  assert.deepEqual(buildWarmupLoads(45,45,5),[]);
  assert.deepEqual(buildWarmupLoads(NaN,45,5),[]);
});
test('plates are per side and distinguish exact from unavailable target loads',()=>{
  const denominations=[2.5,45,25,10,5];
  assert.deepEqual(buildPlateBreakdown(225,45,denominations),{plates:[{plate:45,count:2}],exact:true});
  assert.equal(buildPlateBreakdown(226,45,denominations).exact,false);
  assert.deepEqual(buildPlateBreakdown(45,45,denominations),{plates:[],exact:true});
  assert.deepEqual(denominations,[2.5,45,25,10,5]);
});
test('CSV preserves quoted notes, sorts dates, and omits bodyweight load',()=>{
  const workout=(date,name,set)=>({id:date,date,type:name,exercises:[{id:'e',name:'Pull-up',sets:[set]}],createdAt:date,updatedAt:date});
  const csv=trainingCsv([workout('2026-10-29','Later',{id:'s',reps:8,weightLbs:200,isBodyweight:true,notes:'One, "two"\nthree'}),workout('2026-10-28','Earlier',{id:'s',reps:5,weightLbs:100})]);
  assert.ok(csv.indexOf('Earlier')<csv.indexOf('Later'));
  assert.ok(csv.includes('"8","","","yes"'));
  assert.ok(csv.includes('"One, ""two""\nthree"'));
  assert.equal(csv.includes('"200"'),false);
});
