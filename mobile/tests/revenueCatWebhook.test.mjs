import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRevenueCatWebhookHandler} from '../supabase/functions/revenuecat-webhook/handler.ts';
const event={id:'event-1',app_user_id:'123e4567-e89b-42d3-a456-426614174000',type:'NON_RENEWING_PURCHASE',entitlement_ids:['plus'],event_timestamp_ms:1000};
const request=(value=event,secret='secret')=>new Request('https://example.invalid',{method:'POST',headers:{authorization:secret},body:JSON.stringify({event:value})});
test('recovered webhook rejects unauthorized and malformed events without entitlement writes',async()=>{
  let writes=0;const handler=createRevenueCatWebhookHandler('secret',{updateEntitlement:async()=>{writes++;}});
  assert.equal((await handler(request(event,'wrong'))).status,401);
  assert.equal((await handler(request({...event,app_user_id:'anonymous'}))).status,400);
  assert.equal((await handler(request({...event,event_timestamp_ms:-1}))).status,400);
  assert.equal(writes,0);
});
test('recovered webhook passes event identity and time to the entitlement RPC and handles cancellation',async()=>{
  const writes=[];const handler=createRevenueCatWebhookHandler('secret',{updateEntitlement:async input=>{writes.push(input);}});
  assert.equal((await handler(request())).status,200);assert.equal(writes[0].active,true);assert.equal(writes[0].eventAt,'1970-01-01T00:00:01.000Z');
  await handler(request({...event,type:'CANCELLATION'}));assert.equal(writes[1].active,false);
  await handler(request({...event,type:'RENEWAL'}));await handler(request({...event,entitlement_ids:['other']}));assert.equal(writes.length,2);
});
test('backend failure remains retryable without exposing service details',async()=>{
  const handler=createRevenueCatWebhookHandler('secret',{updateEntitlement:async()=>{throw new Error('private detail');}});
  const response=await handler(request());assert.equal(response.status,503);assert.deepEqual(await response.json(),{error:'entitlement_update_unavailable'});
});
