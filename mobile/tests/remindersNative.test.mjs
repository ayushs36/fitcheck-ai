import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as reminderUtils from '../src/utils/reminders.ts';

const enabled={dailyLogEnabled:true,weeklyReviewEnabled:true,dailyReminderHour:18};
const daily=reminderUtils.DAILY_REMINDER_ID;
const weekly=reminderUtils.WEEKLY_REMINDER_ID;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function deferred(){let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};}

// Run the actual adapter with only the device notification boundary replaced.
// Isolated module state avoids sharing its queue/revision between test cases.
function setup(){
  const pending=new Map();const calls=[];
  const sdk={
    setNotificationHandler:handler=>{sdk.handler=handler;},
    SchedulableTriggerInputTypes:{DAILY:'native-daily',WEEKLY:'native-weekly'},
    getPermissionsAsync:async()=>({granted:true}),
    requestPermissionsAsync:async()=>({granted:true}),
    cancelScheduledNotificationAsync:async id=>{calls.push(['cancel',id]);pending.delete(id);},
    scheduleNotificationAsync:async request=>{calls.push(['schedule',request.identifier]);pending.set(request.identifier,JSON.parse(JSON.stringify(request)));return request.identifier;},
  };
  const source=readFileSync(new URL('../src/notifications/remindersNative.ts',import.meta.url),'utf8');
  const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  const exports={};
  const require=id=>{
    if(id==='expo-notifications')return sdk;
    if(id==='../utils/reminders')return reminderUtils;
    throw new Error('Unexpected adapter dependency: '+id);
  };
  vm.runInNewContext(outputText,{exports,require});
  return {api:exports,sdk,pending,calls};
}

test('native adapter maps daily and weekly triggers and suppresses completed/reviewed work',async()=>{
  const {api,pending}=setup();
  await api.updateReminderSchedule(enabled,true,true);
  assert.deepEqual(pending.get(daily).trigger,{type:'native-daily',hour:18,minute:0});
  assert.deepEqual(pending.get(weekly).trigger,{type:'native-weekly',weekday:2,hour:10,minute:0});
  await api.updateReminderSchedule(enabled,false,true);
  assert.deepEqual([...pending.keys()],[weekly]);
  await api.updateReminderSchedule(enabled,false,false);
  assert.equal(pending.size,0);
});

test('permission denial clears previous schedules and does not request permission implicitly',async()=>{
  const {api,sdk,pending}=setup();await api.updateReminderSchedule(enabled,true,true);
  sdk.getPermissionsAsync=async()=>({granted:false});
  sdk.requestPermissionsAsync=async()=>{assert.fail('schedule update must not prompt');};
  await api.updateReminderSchedule(enabled,true,true);assert.equal(pending.size,0);
});

test('explicit permission request prompts only when needed and respects denial',async()=>{
  const {api,sdk}=setup();let prompts=0;
  sdk.requestPermissionsAsync=async()=>{prompts++;return {granted:false};};
  assert.equal(await api.requestReminderPermission(),true);assert.equal(prompts,0);
  sdk.getPermissionsAsync=async()=>({granted:false});
  assert.equal(await api.requestReminderPermission(),false);assert.equal(prompts,1);
});

test('a newer preference wins while an earlier permission check is pending',async()=>{
  const {api,sdk,pending}=setup();const began=deferred(),release=deferred();let checks=0;
  sdk.getPermissionsAsync=async()=>{if(++checks===1){began.resolve();await release.promise;}return {granted:true};};
  const old=api.updateReminderSchedule(enabled,true,true);await began.promise;
  const latest=api.updateReminderSchedule({...enabled,dailyReminderHour:21,weeklyReviewEnabled:false},true,true);
  release.resolve();await Promise.all([old,latest]);
  assert.deepEqual([...pending.keys()],[daily]);assert.equal(pending.get(daily).trigger.hour,21);
});

test('account cleanup waits for an in-flight schedule then removes it',async()=>{
  const {api,sdk,pending}=setup();const began=deferred(),release=deferred();const schedule=sdk.scheduleNotificationAsync;
  sdk.scheduleNotificationAsync=async request=>{began.resolve();await release.promise;return schedule(request);};
  const update=api.updateReminderSchedule(enabled,true,true);await began.promise;
  const clear=api.clearAccountReminders();release.resolve();await Promise.all([update,clear]);assert.equal(pending.size,0);
});

test('scheduling failure propagates but a later retry replaces partial state',async()=>{
  const {api,sdk,pending}=setup();const schedule=sdk.scheduleNotificationAsync;
  sdk.scheduleNotificationAsync=async request=>{if(request.identifier===weekly)throw new Error('synthetic schedule failure');return schedule(request);};
  await assert.rejects(api.updateReminderSchedule(enabled,true,true),/synthetic schedule failure/);
  sdk.scheduleNotificationAsync=schedule;await api.updateReminderSchedule(enabled,true,true);
  assert.deepEqual([...pending.keys()],[daily,weekly]);
});

test('a rejected cancellation cannot let another still-running cancellation erase a newer schedule',async()=>{
  const {api,sdk,pending}=setup();const release=deferred(),began=deferred();let cancels=0;
  sdk.cancelScheduledNotificationAsync=async id=>{
    const call=++cancels;
    if(call===1)throw new Error('synthetic cancellation failure');
    if(call===2){began.resolve();await release.promise;}
    pending.delete(id);
  };
  const first=api.updateReminderSchedule(enabled,true,true);
  const rejected=assert.rejects(first,/synthetic cancellation failure/);
  await began.promise;await tick();
  const retry=api.updateReminderSchedule(enabled,true,true);await tick();
  const cancellationsBeforeRelease=cancels;
  release.resolve();await Promise.all([rejected,retry]);
  assert.equal(cancellationsBeforeRelease,2,'retry must wait for every earlier native cancellation to settle');
  assert.deepEqual([...pending.keys()],[daily,weekly]);
});

// Build 41 function 11127: foreground reminders show silently, without a badge.
test('registers the recovered foreground banner/list handler without prompting or scheduling',async()=>{
  const {sdk,pending,calls}=setup();
  assert.equal(typeof sdk.handler?.handleNotification,'function');
  assert.deepEqual(JSON.parse(JSON.stringify(await sdk.handler.handleNotification())),{
    shouldPlaySound:false,shouldSetBadge:false,shouldShowBanner:true,shouldShowList:true,
  });
  assert.equal(pending.size,0);assert.equal(calls.length,0);
});
