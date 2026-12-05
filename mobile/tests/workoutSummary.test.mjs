import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getWorkoutHighlight,workoutWorkingSetCount} from '../src/utils/workoutSummary.ts';
const set=(reps,weightLbs,extra={})=>({reps,weightLbs,...extra});
const exercise=(name,sets)=>({name,sets});
const workout=(exercises,type='Upper')=>({type,exercises});

test('summary highlights higher best comparable set output, not the sum of sets',()=>{
  const prior=workout([exercise('Bench',[set(10,100)])]);
  assert.equal(getWorkoutHighlight(workout([exercise('Bench',[set(6,100),set(6,100)])]),[prior]),undefined);
  assert.equal(getWorkoutHighlight(workout([exercise('Bench',[set(11,100)])]),[prior]),'Bench improved on comparable working-set output.');
});
test('highlight matches exact workout type and normalized exercise name in history order',()=>{
  const now=workout([exercise(' Bench ',[set(10,100)])]);
  assert.equal(getWorkoutHighlight(now,[workout([exercise('bench',[set(1,100)])],'Other')]),undefined);
  const older=workout([exercise('bench',[set(1,100)])]);
  const latest=workout([exercise('BENCH',[set(10,100)])]);
  assert.equal(getWorkoutHighlight(now,[latest,older]),undefined);
  assert.equal(getWorkoutHighlight(now,[older,latest]),' Bench  improved on comparable working-set output.');
});
test('warm-up, bodyweight and form-focus sets do not create a comparable output improvement',()=>{
  const previous=workout([exercise('Bench',[set(10,100)])]);
  for(const flag of ['isWarmup','isBodyweight','formFocus']){
    assert.equal(getWorkoutHighlight(workout([exercise('Bench',[set(20,100,{[flag]:true}),set(10,100)])]),[previous]),undefined);
  }
});
test('missing measurements and no prior matching exercise produce no highlight',()=>{
  assert.equal(getWorkoutHighlight(workout([exercise('Bench',[set(undefined,100),set(10,undefined)])]),[workout([exercise('Bench',[])])]),undefined);
  assert.equal(getWorkoutHighlight(workout([exercise('Bench',[set(20,100)])]),[]),undefined);
});
test('the first improved exercise supplies the single recovered highlight',()=>{
  const prior=workout([exercise('Bench',[set(5,100)]),exercise('Row',[set(5,100)])]);
  const now=workout([exercise('Bench',[set(6,100)]),exercise('Row',[set(7,100)])]);
  assert.equal(getWorkoutHighlight(now,[prior]),'Bench improved on comparable working-set output.');
});
test('summary working-set count excludes warm-ups but includes bodyweight and form-focus sets',()=>{
  assert.equal(workoutWorkingSetCount(workout([exercise('Bench',[set(5,100),set(5,50,{isWarmup:true}),set(5,100,{formFocus:true})]),exercise('Pull-up',[set(5,undefined,{isBodyweight:true})])])),3);
  assert.equal(workoutWorkingSetCount(workout([])),0);
});
