import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const documentDirectory='file:///new-container/Documents/';
const directory=`${documentDirectory}fitcheck-progress-photos/`;
const oldDirectory='file:///old-container/Documents/fitcheck-progress-photos/';
const photo={id:'photo-123-abc',createdAt:'2026-11-29T12:00:00.000Z',uri:`${oldDirectory}photo-123-abc.png`};
function setup(entries=[]){
  const files=new Map(entries.map(uri=>[uri,{exists:true,isDirectory:false}]));
  const copies=[];
  const sdk={documentDirectory,
    makeDirectoryAsync:async()=>{},
    getInfoAsync:async uri=>files.get(uri)??{exists:false,isDirectory:false},
    copyAsync:async ({from,to})=>{assert.ok(files.get(from)?.exists);copies.push({from,to});files.set(to,files.get(from));},
  };
  const source=readFileSync(new URL('../src/storage/progressPhotoFiles.ts',import.meta.url),'utf8');
  const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  const exports={};
  vm.runInNewContext(outputText,{exports,require:id=>{assert.equal(id,'expo-file-system/legacy');return sdk;}});
  return {api:exports,sdk,files,copies};
}

test('rebinds a surviving private photo after the app container moves without copying bytes',async()=>{
  const uri=`${directory}photo-123-abc.png`;
  const {api,copies}=setup([uri]);
  const result=await api.migrateProgressPhoto(photo);
  assert.equal(result.uri,uri);assert.equal(result.id,photo.id);assert.equal(result.createdAt,photo.createdAt);
  assert.equal(copies.length,0);
});

test('retains the owner-prefixed filename and remote metadata after relocation',async()=>{
  const name='owner-a-photo-123-abc.png';
  const input={...photo,uri:`${oldDirectory}${name}`,remotePath:'owner-a/photo-123-abc.png'};
  const {api,copies}=setup([`${directory}${name}`,`${directory}owner-b-photo-123-abc.png`,`${directory}photo-123-abc.png`]);
  const result=await api.migrateProgressPhoto(input);
  assert.equal(result.uri,`${directory}${name}`);assert.equal(result.remotePath,input.remotePath);assert.equal(copies.length,0);
});

test('does not substitute another owner or an unprefixed file when the expected file is missing',async()=>{
  const input={...photo,uri:`${oldDirectory}owner-a-photo-123-abc.png`,remotePath:'owner-a/photo-123-abc.png'};
  const {api}=setup([`${directory}owner-b-photo-123-abc.png`,`${directory}photo-123-abc.png`]);
  assert.equal(await api.migrateProgressPhoto(input),input);
});

test('retains missing photo records and ignores directories at the candidate path',async()=>{
  const {api,files}=setup();
  assert.equal(await api.migrateProgressPhoto(photo),photo);
  files.set(`${directory}photo-123-abc.png`,{exists:true,isDirectory:true});
  assert.equal(await api.migrateProgressPhoto(photo),photo);
});

test('does not rebind network, temporary, nested or traversal URIs to an unrelated private file',async()=>{
  const {api}=setup([`${directory}photo-123-abc.png`]);
  for(const uri of ['https://example.invalid/fitcheck-progress-photos/photo-123-abc.png','file:///old-container/tmp/photo-123-abc.png',`${oldDirectory}../photo-123-abc.png`,`${oldDirectory}nested/photo-123-abc.png`]){
    const input={...photo,uri};assert.equal(await api.migrateProgressPhoto(input),input);
  }
});

test('readable temporary files still migrate into durable storage',async()=>{
  const input={...photo,uri:'file:///cache/picker.PNG'};
  const {api,copies}=setup([input.uri]);
  const result=await api.migrateProgressPhoto(input);
  assert.equal(result.uri,`${directory}photo-123-abc.png`);
  assert.equal(copies.length,1);assert.equal(copies[0].from,input.uri);
});

test('copying an older readable private file preserves its owner filename',async()=>{
  const input={...photo,uri:`${oldDirectory}owner-a-photo-123-abc.png`,remotePath:'owner-a/photo-123-abc.png'};
  const {api}=setup([input.uri]);
  assert.equal((await api.migrateProgressPhoto(input)).uri,`${directory}owner-a-photo-123-abc.png`);
});

test('current private references stay unchanged and unavailable document storage retains metadata',async()=>{
  const {api,sdk}=setup();const input={...photo,uri:`${directory}photo-123-abc.png`};
  assert.equal(await api.migrateProgressPhoto(input),input);
  sdk.documentDirectory=null;assert.equal(await api.migrateProgressPhoto(photo),photo);
});
