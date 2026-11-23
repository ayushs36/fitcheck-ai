import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLocalBackupRestore, parseMobileDataBackup, localRestoreSnapshotPrefix} from '../src/storage/localBackup.ts';

const keys = {logs:'logs',workouts:'workouts',settings:'settings',account:'account',todayDraft:'draft',progressPhotos:'photos'};
const stamp='2026-11-22T12:00:00Z';
const log={id:'log-1',date:'2026-11-22',goal:'maintain',weightLbs:180,createdAt:stamp,updatedAt:stamp};
const workout={id:'workout-1',date:'2026-11-22',type:'Strength',exercises:[],createdAt:stamp,updatedAt:stamp};
function backup(){return {exportedAt:stamp,logs:[log],workouts:[workout],settings:{unitSystem:'imperial',defaultGoal:'maintain'},account:null};}
function memory(){
  const values=new Map([['logs','original raw logs'],['settings','original raw settings'],['draft','unfinished'],['photos','photo records']]);
  const writes=[];
  const store={values,writes,
    async getItem(key){return values.get(key)??null;},
    async setItem(key,value){writes.push(['set',key]);values.set(key,value);},
    async multiSet(entries){writes.push(['multiSet',entries.map(([key])=>key)]);for(const [key,value] of entries)values.set(key,value);},
    async multiRemove(keys){writes.push(['multiRemove',keys]);for(const key of keys)values.delete(key);},
  };
  return store;
}
function snapshots(store){return [...store.values].filter(([key])=>key.startsWith(localRestoreSnapshotPrefix));}
function originals(store){return [...store.values].filter(([key])=>!key.startsWith(localRestoreSnapshotPrefix));}

test('malformed backups and duplicate records cannot change stored data',async()=>{
  for(const modify of [
    b=>{b.logs=[{...log,weightLbs:-1}];}, b=>{b.logs=[log,{...log,id:'other'}];},
    b=>{b.logs=[log,{...log,date:'2026-11-21'}];}, b=>{b.workouts=[workout,workout];},
    b=>{b.workouts=[{...workout,exercises:null}];}, b=>{b.settings={unitSystem:'invalid'};},
    b=>{b.account={id:'foreign',authProvider:'apple'};}, b=>{b.logs.push(null);},
    b=>{delete b.settings;}, b=>{b.exportedAt='invalid';},
  ]){
    const b=backup();modify(b);const store=memory();const before=originals(store);
    assert.equal(parseMobileDataBackup(JSON.stringify(b)),null);
    await assert.rejects(createLocalBackupRestore(store,keys)(b),/invalid or duplicate/);
    assert.deepEqual(originals(store),before);assert.equal(store.writes.length,0);
  }
  for(const text of ['not json','null','[]','{"logs":[],"workouts":[]}'])assert.equal(parseMobileDataBackup(text),null);
});

test('legacy exports and complete enhanced settings survive parsing and restore',async()=>{
  const b=backup();delete b.exportedAt;delete b.account;
  b.settings={...b.settings,goalEndDate:'2027-02-01',exerciseCues:[{key:'bench',name:'Bench press',text:'Brace'}],
    trainingPrograms:[{id:'plan',name:'Plan',createdAt:stamp,updatedAt:stamp,days:[{id:'day',name:'Monday',dayOfWeek:1,exercises:[{id:'ex',name:'Bench press',sets:3,minReps:6,maxReps:8,startingWeightLbs:135}]}]}],
    activeTrainingProgramId:'plan',reminders:{dailyLogEnabled:true,weeklyReviewEnabled:false,dailyReminderHour:18},newerField:{preserved:true}};
  const parsed=parseMobileDataBackup(JSON.stringify(b));assert.ok(parsed);assert.equal(parsed.account,null);
  const store=memory();await createLocalBackupRestore(store,keys)(parsed);
  assert.deepEqual(JSON.parse(store.values.get('settings')),b.settings);
  assert.deepEqual(JSON.parse(store.values.get('logs')),b.logs);
  assert.deepEqual(JSON.parse(store.values.get('workouts')),b.workouts);
});

test('verified raw recovery copy precedes replacement and leaves drafts/photos intact',async()=>{
  const store=memory();const before=originals(store);
  await createLocalBackupRestore(store,keys)(backup());
  const saved=snapshots(store);assert.equal(saved.length,1);
  assert.deepEqual(JSON.parse(saved[0][1]).entries,[['logs','original raw logs'],['workouts',null],['settings','original raw settings'],['account',null]]);
  assert.equal(store.writes[0][0],'set');assert.ok(store.writes[0][1].startsWith(localRestoreSnapshotPrefix));
  assert.deepEqual(store.writes[1],['multiSet',['logs','workouts','settings','account']]);
  assert.equal(store.values.get('draft'),'unfinished');assert.equal(store.values.get('photos'),'photo records');
  assert.notDeepEqual(originals(store),before);
});

test('snapshot write or verification failure prevents any destination writes',async()=>{
  for(const mode of ['throw','ignore']){
    const store=memory();const before=originals(store);
    store.setItem=async()=>{if(mode==='throw')throw new Error('private disk detail');};
    await assert.rejects(createLocalBackupRestore(store,keys)(backup()),{message:'Could not preserve your current records. Nothing was replaced.'});
    assert.deepEqual(originals(store),before);assert.equal(store.writes.length,0);
  }
});

test('partial write failure rolls back original bytes and missing keys',async()=>{
  const store=memory();const before=originals(store);const write=store.multiSet;let calls=0;
  store.multiSet=async entries=>{if(++calls===1){await write(entries.slice(0,2));throw new Error('interrupted');}await write(entries);};
  await assert.rejects(createLocalBackupRestore(store,keys)(backup()),{message:'Restore failed. Your previous records were restored.'});
  assert.deepEqual(originals(store),before);assert.equal(snapshots(store).length,1);
});

test('silently incomplete replacement is detected and rolled back',async()=>{
  const store=memory();const before=originals(store);const write=store.multiSet;let calls=0;
  store.multiSet=async entries=>write(++calls===1?entries.slice(0,1):entries);
  await assert.rejects(createLocalBackupRestore(store,keys)(backup()),/previous records were restored/);
  assert.deepEqual(originals(store),before);
});

test('failed rollback keeps recovery copy and never reports success',async()=>{
  const store=memory();const write=store.multiSet;let calls=0;
  store.multiSet=async entries=>{if(++calls===1)await write(entries.slice(0,2));throw new Error('disk failure');};
  await assert.rejects(createLocalBackupRestore(store,keys)(backup()),/recovery copy.*Stop editing/);
  assert.equal(snapshots(store).length,1);
  assert.equal(JSON.parse(snapshots(store)[0][1]).entries[0][1],'original raw logs');
});

test('separate helper instances refuse overlapping restores',async()=>{
  const store=memory();const restore=createLocalBackupRestore(store,keys);
  const results=await Promise.allSettled([restore(backup()),createLocalBackupRestore(store,keys)(backup())]);
  assert.deepEqual(results.map(r=>r.status),['fulfilled','rejected']);
  assert.match(results[1].reason.message,/already running/);assert.equal(snapshots(store).length,1);
});

test('repeated restores retain each earlier recovery snapshot',async()=>{
  const store=memory();const restore=createLocalBackupRestore(store,keys);
  await restore(backup());const first=snapshots(store)[0];await restore({...backup(),logs:[]});
  assert.equal(snapshots(store).length,2);assert.equal(store.values.get(first[0]),first[1]);
});

test('incoming backup is captured before asynchronous storage work',async()=>{
  const store=memory();const b=backup();const restoring=createLocalBackupRestore(store,keys)(b);
  b.logs=[];b.settings.defaultGoal='cut';await restoring;
  assert.deepEqual(JSON.parse(store.values.get('logs')),[log]);
  assert.equal(JSON.parse(store.values.get('settings')).defaultGoal,'maintain');
});
