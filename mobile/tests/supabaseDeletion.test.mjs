import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSupabaseDeletionAdapter} from '../supabase/functions/delete-account/supabase.ts';

function setup(storage) {
  const user = {id: 'owner', is_anonymous: false,
    user_metadata: {sub: 'untrusted-subject'},
    identities: [{provider: 'apple', user_id: 'owner', identity_data: {sub: 'verified-apple'}}]};
  const calls = [];
  const auth = {
    getUser: async token => {calls.push(['verify', token]); return {data: {user}, error: null};},
    admin: {deleteUser: async (...args) => {calls.push(['delete', ...args]); return {data: {user}, error: null};}},
  };
  return {user, calls, auth, adapter: createSupabaseDeletionAdapter(auth, storage)};
}

test('deletion uses server-verified Apple identity and hard deletes only verified caller', async () => {
  const {adapter, calls} = setup();
  assert.deepEqual(await adapter.authenticate('access-token'), {id: 'owner', appleSubject: 'verified-apple'});
  await adapter.deleteUser('owner');
  assert.deepEqual(calls, [['verify', 'access-token'], ['delete', 'owner', false]]);
  await assert.rejects(adapter.deleteUser('owner'));
});

test('deletion cannot target an unverified or different account', async () => {
  const {adapter, calls} = setup();
  await assert.rejects(adapter.deleteUser('owner'));
  await adapter.authenticate('access-token');
  await assert.rejects(adapter.deleteUser('another-account'));
  assert.equal(calls.some(call => call[0] === 'delete'), false);
});

test('missing, ambiguous, foreign, or anonymous Apple identity fails closed', async () => {
  for (const modify of [
    user => {user.identities = [];},
    user => {user.identities.push({...user.identities[0]});},
    user => {user.identities[0].user_id = 'another-account';},
    user => {user.identities[0].identity_data = {};},
    user => {user.is_anonymous = true;},
  ]) {
    const {adapter, user} = setup();
    modify(user);
    assert.equal(await adapter.authenticate('access-token'), null);
    await assert.rejects(adapter.deleteUser('owner'));
  }
});

test('failed reauthentication clears previous deletion authorization', async () => {
  const {adapter, auth} = setup();
  await adapter.authenticate('valid-token');
  auth.getUser = async () => ({data: {user: null}, error: {status: 401}});
  assert.equal(await adapter.authenticate('expired-token'), null);
  await assert.rejects(adapter.deleteUser('owner'));
});

test('Supabase service errors stay generic and cannot report deletion success', async () => {
  const {adapter, auth} = setup();
  auth.getUser = async () => ({data: {user: null}, error: {status: 503, message: 'private-details'}});
  await assert.rejects(adapter.authenticate('token'), {message: 'Account verification unavailable.'});
  const second = setup();
  await second.adapter.authenticate('token');
  second.auth.admin.deleteUser = async () => ({error: {message: 'private-details'}});
  await assert.rejects(second.adapter.deleteUser('owner'), {message: 'Account deletion unavailable.'});
});


function photoStorage(count) {
  const objects = new Set(Array.from({length: count}, (_, i) => `owner/photo-${String(i).padStart(4, '0')}.jpg`));
  objects.add('another-account/keep.jpg');
  const lists = [], removals = [];
  const bucket = {
    async list(prefix, options) {
      lists.push({prefix, ...options});
      const names = [...objects].filter(path => path.startsWith(`${prefix}/`)).sort();
      return {data: names.slice(options.offset ?? 0, (options.offset ?? 0) + options.limit).map(path => ({name: path.slice(prefix.length + 1)})), error: null};
    },
    async remove(paths) {
      removals.push(paths);
      for (const path of paths) objects.delete(path);
      return {data: [], error: null};
    },
  };
  const storage = {from(name) {assert.equal(name, 'progress-photos'); return bucket;}};
  return {objects, lists, removals, bucket, ...setup(storage)};
}

test('photo deletion drains more than one page without skipping records or touching another account', async () => {
  const m = photoStorage(250);
  await m.adapter.authenticate('token');
  await m.adapter.deleteProgressPhotos('owner');
  assert.deepEqual([...m.objects], ['another-account/keep.jpg']);
  assert.deepEqual(m.removals.map(paths => paths.length), [100, 100, 50]);
  assert.ok(m.lists.every(call => (call.offset ?? 0) === 0));
  assert.equal(m.lists.length, 4);
});

test('photo deletion requires the verified owner before any storage request', async () => {
  const m = photoStorage(1);
  await assert.rejects(m.adapter.deleteProgressPhotos('owner'), /not verified/);
  await m.adapter.authenticate('token');
  await assert.rejects(m.adapter.deleteProgressPhotos('another-account'), /not verified/);
  assert.equal(m.lists.length, 0);
  assert.equal(m.removals.length, 0);
});

test('later photo-list and remove failures stop cleanup with a generic error', async () => {
  for (const failure of ['list', 'remove']) {
    const m = photoStorage(150);
    const original = m.bucket[failure];
    let calls = 0;
    m.bucket[failure] = async (...args) => ++calls === 2 ? {data: null, error: {message: 'private-service-detail'}} : original(...args);
    await m.adapter.authenticate('token');
    await assert.rejects(m.adapter.deleteProgressPhotos('owner'), {message: 'Progress photo deletion unavailable.'});
    assert.equal([...m.objects].filter(path => path.startsWith('owner/')).length, 50);
    assert.equal(m.calls.some(call => call[0] === 'delete'), false);
  }
});

test('repeated undeleted objects cannot cause an endless cleanup loop or false success', async () => {
  const m = photoStorage(1);
  m.bucket.remove = async () => ({data: [], error: null});
  await m.adapter.authenticate('token');
  await assert.rejects(m.adapter.deleteProgressPhotos('owner'), {message: 'Progress photo deletion unavailable.'});
  assert.equal(m.lists.length, 2);
  assert.equal(m.objects.has('owner/photo-0000.jpg'), true);
});

test('invalid object names or missing listing data fail before deletion', async () => {
  for (const data of [null, [{name: '../outside.jpg'}], [{name: ''}], [{name: 'nested/photo.jpg'}], [{name: '..'}], [{name: '.'}], [{name: '   '}], [{name: 'nested\\photo.jpg'}]]) {
    const m = photoStorage(1);
    m.bucket.list = async () => ({data, error: null});
    await m.adapter.authenticate('token');
    await assert.rejects(m.adapter.deleteProgressPhotos('owner'), {message: 'Progress photo deletion unavailable.'});
    assert.equal(m.removals.length, 0);
  }
});

test('verified Google/email identities allow standard deletion without trusting metadata',async()=>{
  for(const provider of ['google','email']){
    const {adapter,user}=setup();
    user.identities=[{provider,user_id:'owner',identity_data:{sub:'synthetic'}}];
    user.user_metadata={provider:'apple',sub:'untrusted'};
    assert.deepEqual(await adapter.authenticate('token'),{id:'owner',appleSubject:null});
    await adapter.deleteUser('owner');
  }
});
test('linked Apple requires its verified subject regardless of primary provider',async()=>{
  const {adapter,user}=setup();
  user.app_metadata={provider:'google'};
  user.identities.push({provider:'google',user_id:'owner',identity_data:{sub:'google-subject'}});
  assert.deepEqual(await adapter.authenticate('token'),{id:'owner',appleSubject:'verified-apple'});
});
test('unsupported and foreign non-Apple identities cannot authorize deletion',async()=>{
  for(const identity of [{provider:'unknown',user_id:'owner'},{provider:'google',user_id:'other'}]){
    const {adapter,user}=setup();user.identities=[identity];
    assert.equal(await adapter.authenticate('token'),null);
    await assert.rejects(adapter.deleteUser('owner'));
  }
});
