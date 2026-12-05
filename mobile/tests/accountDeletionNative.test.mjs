import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as flow from '../src/cloud/accountDeletionFlow.ts';
import * as remote from '../src/cloud/accountDeletionRemote.ts';
import * as recovery from '../src/cloud/deletionRecovery.ts';

const owner='00000000-0000-0000-0000-000000000001';
function setup(){
  const values=new Map(),calls=[];
  const storage={getItem:async key=>values.get(key)??null,setItem:async(key,value)=>{calls.push('journal');values.set(key,value);}};
  const user={id:owner,identities:[{provider:'google'}]};
  const client={auth:{
    getSession:async()=>({data:{session:{user:{id:owner},access_token:'synthetic-token'}},error:null}),
    getUser:async()=>{calls.push('verify');return {data:{user},error:null};},
  },functions:{invoke:async(name,options)=>{calls.push(['request',name,options.body]);return {data:{deleted:true},error:null};}}};
  const dependencies={
    '@react-native-async-storage/async-storage':{__esModule:true,default:storage},
    './appleAuth':{confirmAppleAccountDeletion:async(...args)=>{calls.push(['apple',...args]);return 'cancelled';}},
    './accountDeletionFlow':flow,'./accountDeletionRemote':remote,'./deletionRecovery':recovery,
    './client':{getMobileCloudClient:()=>{calls.push('client');return client;}},
  };
  const source=readFileSync(new URL('../src/cloud/accountDeletion.ts',import.meta.url),'utf8');
  const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  const exports={};
  vm.runInNewContext(outputText,{exports,require:id=>{
    if(!(id in dependencies))throw Error('Unexpected dependency '+id);
    return dependencies[id];
  }});
  return {api:exports,calls,storage,values,user};
}
test('provider dispatch requires confirmation before Apple, storage or client access',async()=>{
  const {api,calls}=setup();
  await assert.rejects(api.confirmAccountDeletion(owner,false),/Confirm account deletion/);
  await assert.rejects(api.confirmAccountDeletion('',true),/Confirm account deletion/);
  assert.deepEqual(calls,[]);
});
test('Apple dispatch preserves its fresh-confirmation path and cancellation',async()=>{
  const {api,calls,values,user}=setup();
  user.identities.push({provider:'apple'});
  assert.equal(await api.confirmAccountDeletion(owner,true),'cancelled');
  assert.deepEqual(calls,['client','verify',['apple',owner,true]]);assert.equal(values.size,0);
});
test('non-Apple dispatch checks journal then verifies identity without an Apple prompt',async()=>{
  for(const provider of ['google','email',null]){
    const {api,calls,values,user}=setup();
    user.identities=provider?[{provider}]:[];
    assert.equal(await api.confirmAccountDeletion(owner,true),'deleted');
    assert.deepEqual(calls,['client','verify','journal','verify','verify',['request','delete-account',{confirmed:true}]]);
    assert.deepEqual([...values.values()],['[]']);
  }
});
test('unwritable or pending cleanup journal blocks the standard network request',async()=>{
  for(const pending of [false,true]){
    const {api,calls,storage,values}=setup();
    if(pending)values.set('fitcheck-coach:pending-deletion-cleanup:v1',JSON.stringify([owner]));
    else storage.setItem=async()=>{throw Error('synthetic disk failure');};
    await assert.rejects(api.confirmAccountDeletion(owner,true),pending?/Finish pending/:/disk failure/);
    assert.deepEqual(calls,['client','verify']);
  }
});
