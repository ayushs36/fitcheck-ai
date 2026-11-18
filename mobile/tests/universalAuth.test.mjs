import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authorizationCodeFromUrl,validateEmailAddress,mobileAuthRedirectUrl} from '../src/cloud/authRedirect.ts';
import {completeAuthRedirect,sendEmailSignInLink,signInWithGoogle} from '../src/cloud/universalAuth.ts';
const callback='fitcheckai://auth/callback?code=code123';
function mock(){
  const calls=[];
  const auth={
    exchangeCodeForSession:async code=>{calls.push(['exchange',code]);return {error:null};},
    signInWithOtp:async options=>{calls.push(['email',options]);return {error:null};},
    signInWithOAuth:async options=>{calls.push(['oauth',options]);return {data:{url:'https://example.invalid/oauth'},error:null};},
  };
  return {calls,auth};
}
test('only the registered callback scheme, host, and path supply authorization codes',()=>{
  assert.equal(authorizationCodeFromUrl(callback),'code123');
  for(const input of [null,'bad URL','https://auth/callback?code=x','fitcheckai://auth.evil/callback?code=x','fitcheckai://auth/other?code=x','fitcheckai://auth/callback#access_token=x'])assert.equal(authorizationCodeFromUrl(input),null);
});
test('email normalization and redirect are compatible with the recovered build',async()=>{
  assert.equal(validateEmailAddress(' USER@Example.COM '),'user@example.com');
  assert.throws(()=>validateEmailAddress('bad@address'),/valid email/);
  const {auth,calls}=mock();await sendEmailSignInLink(auth,' USER@Example.COM ');
  assert.deepEqual(calls,[['email',{email:'user@example.com',options:{emailRedirectTo:mobileAuthRedirectUrl()}}]]);
});
test('unrelated links never call the auth service; exchange errors remain sanitized',async()=>{
  const {auth,calls}=mock();assert.equal(await completeAuthRedirect(auth,'https://example.invalid?code=x'),false);assert.deepEqual(calls,[]);
  auth.exchangeCodeForSession=async()=>({error:new Error('private-token')});
  await assert.rejects(()=>completeAuthRedirect(auth,callback),{message:'That sign-in link could not be completed.'});
});
test('Google cancellation returns without exchanging a code',async()=>{
  for(const type of ['cancel','dismiss']){
    const {auth,calls}=mock();assert.equal(await signInWithGoogle(auth,{openAuthSessionAsync:async()=>({type})}),false);
    assert.equal(calls.some(c=>c[0]==='exchange'),false);
  }
});
test('Google success exchanges only the registered callback code',async()=>{
  const {auth,calls}=mock();const browser={openAuthSessionAsync:async(url,redirect)=>{assert.equal(url,'https://example.invalid/oauth');assert.equal(redirect,mobileAuthRedirectUrl());return {type:'success',url:callback};}};
  assert.equal(await signInWithGoogle(auth,browser),true);
  assert.deepEqual(calls.at(-1),['exchange','code123']);
  assert.equal(calls[0][1].options.skipBrowserRedirect,true);
});
