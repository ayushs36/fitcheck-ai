import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reminderRequests,defaultReminderPreferences} from '../src/utils/reminders.ts';
import {calculateProgressInsights} from '../src/utils/progressInsights.ts';
import {savePhaseSettings} from '../src/utils/goalPhases.ts';
import {isUserSettings} from '../src/storage/validateRecords.ts';
test('reminders default off, stop for a completed daily log, and require a ready weekly review',()=>{
  assert.deepEqual(reminderRequests(defaultReminderPreferences,true,true),[]);
  const enabled={...defaultReminderPreferences,dailyLogEnabled:true,weeklyReviewEnabled:true};
  const both=reminderRequests(enabled,true,true);
  assert.deepEqual(both.map(row=>row.identifier),['fitcheck-daily-log','fitcheck-weekly-review']);
  assert.deepEqual(both[0].trigger,{type:'daily',hour:20,minute:0});
  assert.deepEqual(both[1].trigger,{type:'weekly',weekday:2,hour:10,minute:0});
  assert.equal(reminderRequests(enabled,false,true).length,1);
  assert.deepEqual(reminderRequests(enabled,false,false),[]);
});
test('goal dates survive phase creation and edits without changing the initial target',()=>{
  const base={unitSystem:'imperial',defaultGoal:'cut',startingWeightLbs:180,targetWeightLbs:170,weeklyGoalPaceLbs:1,goalEndDate:'2027-02-01'};
  const one=savePhaseSettings(null,base,[],'2026-11-18','p');
  const two=savePhaseSettings(one,{...one,goalEndDate:'2027-03-01'},[],'2026-11-19','unused');
  assert.equal(two.goalPhases[0].initialTargets.goalEndDate,'2027-02-01');
  assert.equal(two.goalPhases[0].targets.goalEndDate,'2027-03-01');
  assert.equal(isUserSettings(two),true);
  const bad=structuredClone(two);bad.goalPhases[0].targets.goalEndDate='2027-02-30';assert.equal(isUserSettings(bad),false);
});
test('an explicit target date takes precedence, including when a weekly pace has not been chosen',()=>{
  const settings={unitSystem:'imperial',defaultGoal:'cut',startingWeightLbs:180,targetWeightLbs:170,goalEndDate:'2027-02-01'};
  const needsPace=calculateProgressInsights([],settings).goalTimeline;
  assert.equal(needsPace.status,'needsPace');assert.equal(needsPace.plannedDate,'2027-02-01');
  assert.equal(calculateProgressInsights([],{...settings,weeklyGoalPaceLbs:1}).goalTimeline.plannedDate,'2027-02-01');
});
