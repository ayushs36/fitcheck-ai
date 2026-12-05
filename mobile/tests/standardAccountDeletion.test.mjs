import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runStandardAccountDeletion} from '../src/cloud/accountDeletionFlow.ts';
import {createAccountDeletionRemote} from '../src/cloud/accountDeletionRemote.ts';
import {openAccountSession} from '../src/cloud/session.ts';
import {createDeleteAccountHandler} from '../supabase/functions/delete-account/handler.ts';
import {createSupabaseDeletionAdapter} from '../supabase/functions/delete-account/supabase.ts';

const owner = '00000000-0000-0000-0000-000000000001';
function setup() {
  const calls=[];
  return {calls, dependencies: {
    verifyAccount: async()=>{calls.push('verify');return owner;},
    deleteRemote: async body=>{calls.push(body);return {deleted:true};},
  }};
}
test('standard deletion sends only confirmed after verifying the expected account',async()=>{
  const {calls,dependencies}=setup();
  assert.equal(await runStandardAccountDeletion(owner,true,dependencies),'deleted');
  assert.deepEqual(calls,['verify',{confirmed:true}]);
});
test('standard deletion refuses missing confirmation or owner before calling dependencies',async()=>{
  for(const [id,confirmed] of [[owner,false],['',true]]) {
    const {calls,dependencies}=setup();
    await assert.rejects(runStandardAccountDeletion(id,confirmed,dependencies),/Confirm account deletion/);
    assert.deepEqual(calls,[]);
  }
});
test('standard deletion rejects a changed or unverified account before sending a request',async()=>{
  for(const verified of [null,'another-owner']) {
    const {calls,dependencies}=setup();dependencies.verifyAccount=async()=>verified;
    await assert.rejects(runStandardAccountDeletion(owner,true,dependencies),/account changed/);
    assert.deepEqual(calls,[]);
  }
});
test('standard deletion requires deleted true rather than a successful transport response',async()=>{
  for(const response of [null,undefined,{},true,{deleted:false},{deleted:'true'},{error:'not_deleted'}]) {
    const {dependencies}=setup();dependencies.deleteRemote=async()=>response;
    await assert.rejects(runStandardAccountDeletion(owner,true,dependencies),/Device records were retained/);
  }
});
test('standard remote adapter re-verifies identity after the first flow verification',async()=>{
  let sessions=0,invocations=0;
  const client={auth:{
    getSession:async()=>({data:{session:{user:{id:owner},access_token:'synthetic-token'}},error:null}),
    getUser:async()=>({data:{user:{id:++sessions===1?owner:'different-owner'}},error:null}),
  },functions:{invoke:async()=>{invocations++;return {data:{deleted:true},error:null};}}};
  await assert.rejects(runStandardAccountDeletion(owner,true,createAccountDeletionRemote(client,owner)),/could not be verified/);
  assert.equal(invocations,0);
});

for(const scenario of [
  {provider:'google',identities:['google'],status:401},
  {provider:'email',identities:['email'],status:401},
  {provider:'google',identities:['google','apple'],status:400},
]) {
  test(`standard ${scenario.identities.join('+')} backend rejection retains active records and pending edits`,async()=>{
    const values=new Map();let signOuts=0;const mutations=[];const requests=[];
    const user={id:owner,email:'synthetic@example.invalid',is_anonymous:false,app_metadata:{provider:scenario.provider},
      identities:scenario.identities.map(provider=>({provider,user_id:owner,identity_data:{sub:`synthetic-${provider}`}}))};
    const getUser=async()=>({data:{user},error:null});
    const adapter=createSupabaseDeletionAdapter({getUser,admin:{deleteUser:async()=>{mutations.push('delete');throw Error('Unexpected delete');}}},
      {from:()=>{mutations.push('storage');throw Error('Unexpected storage access');}});
    const handler=createDeleteAccountHandler({...adapter,
      claimAttempt:async()=>{mutations.push('limiter');return true;},
      exchangeAppleCode:async()=>{mutations.push('exchange');throw Error('Unexpected exchange');},
      revokeAppleToken:async()=>{mutations.push('revoke');},
    });
    const storage={getItem:async key=>values.get(key)??null,setItem:async(key,value)=>{values.set(key,value);}};
    const client={auth:{getUser,
      getSession:async()=>({data:{session:{user,access_token:'synthetic-token'}},error:null}),
      onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
      signOut:async()=>{signOuts++;return {error:null};},
    },functions:{invoke:async(name,options)=>{
      assert.equal(name,'delete-account');requests.push(options.body);
      const result=await handler(new Request('https://example.invalid/delete-account',{method:'POST',headers:options.headers,body:JSON.stringify(options.body)}));
      assert.equal(result.status,scenario.status);
      return {data:null,error:{message:'synthetic server rejection'}};
    }}};
    const session=await openAccountSession(client,storage);
    assert.equal(session.provider,scenario.provider);
    await session.data.saveUserSettings({unitSystem:'imperial',defaultGoal:'cut'});
    const before=[...values];
    await assert.rejects(session.deleteAccount(id=>runStandardAccountDeletion(id,true,createAccountDeletionRemote(client,id))),/could not be confirmed/);
    assert.deepEqual(requests,[{confirmed:true}]);
    assert.deepEqual([...values],before);
    assert.equal((await session.data.loadUserSettings()).defaultGoal,'cut');
    assert.equal(signOuts,0);assert.deepEqual(mutations,[]);
    session.close();
  });
}
