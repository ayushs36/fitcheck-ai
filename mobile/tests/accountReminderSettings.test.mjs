import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadAccountReminderContext,saveAccountReminderPreferences} from '../src/utils/accountReminderSettings.ts';
const date='2026-12-05';
function setup(){
  const state={settings:{unitSystem:'imperial',defaultGoal:'cut'},logs:[],draft:null,writes:[]};
  const storage={loadUserSettings:async()=>state.settings,loadDailyLogsDescending:async()=>state.logs,
    loadTodayLogDraft:async day=>{assert.equal(day,date);return state.draft;},
    saveUserSettings:async(next,previous)=>{state.writes.push({next,previous});state.settings=next;}};
  return {state,storage};
}
test('Account reminder eligibility uses current drafts before saved logs',async()=>{
  const {state,storage}=setup();state.logs=[{date,weightLbs:180,calories:2400,proteinGrams:150,steps:8000}];
  assert.equal((await loadAccountReminderContext(storage,date)).dailyIncomplete,false);
  state.draft={weightLbs:'180',calories:'',proteinGrams:'150',steps:'8000'};
  assert.equal((await loadAccountReminderContext(storage,date)).dailyIncomplete,true);
});
test('a new day does not treat older completed logs as complete today',async()=>{
  const {state,storage}=setup();state.logs=[{date:'2026-12-04',weightLbs:180,calories:2400,proteinGrams:150,steps:8000}];
  assert.equal((await loadAccountReminderContext(storage,date)).dailyIncomplete,true);
});
test('reminder save preserves fresh goals, programs and unknown settings fields',async()=>{
  const {state,storage}=setup();state.settings={...state.settings,defaultGoal:'bulk',customPrograms:[{id:'keep'}],futureField:'keep'};
  const previous=state.settings;const reminders={dailyLogEnabled:true,weeklyReviewEnabled:false,dailyReminderHour:20};
  const saved=await saveAccountReminderPreferences(storage,date,reminders);
  assert.equal(saved.settings.defaultGoal,'bulk');assert.equal(saved.settings.futureField,'keep');
  assert.equal(saved.settings.customPrograms,previous.customPrograms);assert.equal(state.writes[0].previous,previous);
  assert.deepEqual(saved.settings.reminders,reminders);
});
test('missing settings and failed reads prevent all preference writes',async()=>{
  const {state,storage}=setup();state.settings=null;
  await assert.rejects(saveAccountReminderPreferences(storage,date,{}));assert.equal(state.writes.length,0);
  storage.loadTodayLogDraft=async()=>{throw Error('unreadable draft');};
  await assert.rejects(loadAccountReminderContext(storage,date),/unreadable/);assert.equal(state.writes.length,0);
});
