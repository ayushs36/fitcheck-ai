import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPlusBilling,hasPlus} from '../src/billing/plusBilling.ts';
function mock(){
  const calls=[];let owner=null;
  const info=()=>({originalAppUserId:owner,entitlements:{active:owner==='paid'?{plus:{}}:{}}});
  const sdk={configure:options=>{owner=options.appUserID;calls.push(['configure',owner]);},logIn:async id=>{owner=id;calls.push(['login',id]);},logOut:async()=>{calls.push(['logout',owner]);owner=null;},
    getOfferings:async()=>({current:{identifier:'default'}}),getCustomerInfo:async()=>info(),purchasePackage:async item=>{calls.push(['buy',owner,item.identifier]);return{customerInfo:info()};},restorePurchases:async()=>{calls.push(['restore',owner]);return info();}};
  return{calls,sdk};
}
test('Plus access comes only from the active entitlement and unavailable builds never configure purchases',async()=>{
  assert.equal(hasPlus({entitlements:{active:{plus:{}}}}),true);assert.equal(hasPlus({entitlements:{active:{}}}),false);
  const{sdk,calls}=mock();const billing=createPlusBilling(sdk);billing.activate('paid');
  await assert.rejects(billing.open('paid'),/not configured/);assert.deepEqual(calls,[]);
});
test('account switching identifies the new user before purchase or restore',async()=>{
  const{sdk,calls}=mock();const billing=createPlusBilling(sdk,'public-key');billing.activate('paid');
  assert.equal(hasPlus((await billing.open('paid')).customer),true);
  billing.activate('free');await billing.close('paid');
  assert.equal(hasPlus((await billing.open('free')).customer),false);
  await billing.buy('free',{identifier:'lifetime'});await billing.restore('free');
  assert.deepEqual(calls,[['configure','paid'],['login','free'],['buy','free','lifetime'],['restore','free']]);
  await assert.rejects(billing.buy('paid',{identifier:'lifetime'}),/Sign in again/);
});
test('sign-out invalidates an in-flight customer result and waits to log out safely',async()=>{
  const{sdk,calls}=mock();let release;let started;
  const began=new Promise(resolve=>{started=resolve;});
  sdk.getCustomerInfo=()=>{started();return new Promise(resolve=>{release=resolve;});};
  const billing=createPlusBilling(sdk,'public-key');billing.activate('paid');
  const opening=billing.open('paid');const rejected=assert.rejects(opening,/Sign in again/);await began;
  const closing=billing.close('paid');release({entitlements:{active:{plus:{}}}});
  await rejected;await closing;assert.deepEqual(calls,[['configure','paid'],['logout','paid']]);
});
test('purchase failures leave the queue usable for a later restore',async()=>{
  const{sdk}=mock();sdk.purchasePackage=async()=>{throw{userCancelled:true};};
  const billing=createPlusBilling(sdk,'public-key');billing.activate('paid');
  await assert.rejects(billing.buy('paid',{identifier:'lifetime'}));
  assert.equal(hasPlus(await billing.restore('paid')),true);
});
