import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProgressPhotoBackup,progressPhotoPath} from '../src/cloud/progressPhotoBackup.ts';
const photo={id:'photo-1',uri:'file:///private/photo.jpg',createdAt:'2026-11-18T00:00:00Z'};
function mock(){
  const calls=[];let active=true;let identity='owner-a';
  const bucket={upload:async(path,bytes,options)=>{calls.push(['upload',path,options]);return{error:null};},list:async()=>({data:[],error:null}),createSignedUrl:async(path,ttl)=>{calls.push(['url',path,ttl]);return{data:{signedUrl:'https://example.invalid/signed'},error:null};},remove:async paths=>{calls.push(['remove',paths]);return{error:null};}};
  const client={auth:{getUser:async()=>({data:{user:{id:identity}},error:null})},storage:{from:name=>{assert.equal(name,'progress-photos');return bucket;}}};
  const files={exists:async uri=>Boolean(uri),read:async()=>new ArrayBuffer(10),destination:async(id,ext)=>`file:///private/${id}.${ext}`,download:async(url,path)=>{calls.push(['download',url,path]);}};
  return{calls,bucket,client,files,close:()=>{active=false;},switch:()=>{identity='owner-b';},service:createProgressPhotoBackup(client,'owner-a',files,()=>active)};
}
test('photo paths reject cross-account prefixes and path traversal',()=>{
  assert.equal(progressPhotoPath('owner-a',photo),'owner-a/photo-1.jpg');
  for(const remotePath of ['owner-b/photo-1.jpg','owner-a/../secret.jpg','owner-a/a/b.jpg'])assert.throws(()=>progressPhotoPath('owner-a',{...photo,remotePath}));
});
test('upload uses private account path, preserves immutable uploads, and stores the remote reference',async()=>{
  const m=mock();const result=await m.service.backUp(photo);
  assert.equal(result.remotePath,'owner-a/photo-1.jpg');
  assert.deepEqual(m.calls[0],['upload','owner-a/photo-1.jpg',{contentType:'image/jpeg',upsert:false}]);
  await m.service.backUp(result);assert.equal(m.calls.length,1);
});
test('identity changes and closed sessions cannot upload or remove another account photo',async()=>{
  const m=mock();m.switch();await assert.rejects(m.service.backUp(photo),/Sign in/);assert.deepEqual(m.calls,[]);
  const n=mock();n.close();await assert.rejects(n.service.remove({...photo,remotePath:'owner-a/photo-1.jpg'}),/closed/);assert.deepEqual(n.calls,[]);
});
test('remote restore downloads with a short-lived URL, preserves local photos, and scopes filenames by owner',async()=>{
  const m=mock();m.bucket.list=async()=>({data:[{name:'photo-2.png',created_at:'2026-11-18T01:00:00Z'},{name:'../bad.jpg'}],error:null});
  const result=await m.service.restoreAll([photo]);
  assert.equal(result.length,2);assert.equal(result[0].id,'photo-2');assert.equal(result[0].uri,'file:///private/owner-a-photo-2.png');
  assert.ok(m.calls.some(row=>row[0]==='url'&&row[1]==='owner-a/photo-2.png'&&row[2]===600));
});
test('oversized photos and failed remote deletes preserve local metadata',async()=>{
  const m=mock();m.files.read=async()=>new ArrayBuffer(8*1024*1024+1);
  await assert.rejects(m.service.backUp(photo),/8 MB/);assert.deepEqual(m.calls,[]);
  m.bucket.remove=async()=>({error:{message:'network'}});
  await assert.rejects(m.service.remove({...photo,remotePath:'owner-a/photo-1.jpg'}),/could not be removed/);
});
