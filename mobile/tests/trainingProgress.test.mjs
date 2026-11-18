import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildTrainingProgress} from '../src/utils/trainingProgress.ts';
const workout=(date,sets=[],name='Bench Press')=>({id:date,date,type:'Upper',createdAt:date,updatedAt:date,exercises:[{id:'e',name,muscleGroup:'Chest',sets}]});
test('training volume counts comparable working sets, not reps or tonnage',()=>{
  const result=buildTrainingProgress([workout('2026-11-18',[{reps:10,weightLbs:100},{reps:8,isBodyweight:true},{reps:12,isWarmup:true},{reps:12,formFocus:true},{reps:0}])],'2026-11-18');
  assert.equal(result.weeklyVolume,2);assert.equal(result.volumeLast28Days,2);
  assert.deepEqual(result.muscleVolume,[{muscleGroup:'Chest',sets:2}]);
  assert.equal(result.records[0].estimatedOneRepMax,133.3);
});
test('rolling windows include today, exclude future dates, and count unique dates',()=>{
  const rows=['2026-11-18','2026-11-18','2026-11-12','2026-11-11','2026-10-22','2026-10-21','2026-11-19'].map(date=>workout(date,[{reps:5,weightLbs:100}]));
  const result=buildTrainingProgress(rows,'2026-11-18');
  assert.equal(result.weeklyVolume,3);assert.equal(result.previousWeeklyVolume,1);
  assert.equal(result.volumeLast28Days,5);assert.equal(result.previousVolumeLast28Days,1);
  assert.equal(result.workoutsLast28Days,4);assert.equal(result.consistencyPercent,14);
});
test('normalized exercise records choose highest score and the newest date on a tie',()=>{
  const result=buildTrainingProgress([workout('2026-11-17',[{reps:6,weightLbs:100}]),workout('2026-11-18',[{reps:6,weightLbs:100}],' bench   press '),workout('2026-11-18',[{reps:8,isBodyweight:true}],'Pull-up')],'2026-11-18');
  assert.equal(result.records.length,2);assert.equal(result.records.find(r=>r.estimatedOneRepMax).date,'2026-11-18');
  assert.equal(result.records.find(r=>r.exercise==='Pull-up').estimatedOneRepMax,undefined);
});
