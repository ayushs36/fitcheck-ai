// Offline recovery probe. No Supabase client or network transport is created.
// Run with node --experimental-strip-types from any directory.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

globalThis.fetch = async () => { throw new Error('Network is forbidden in this offline probe.'); };
const root = fileURLToPath(new URL('../../../mobile/supabase/functions/delete-account/', import.meta.url));
const args = process.argv.slice(2);
assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--reference-dir'),
  'Usage: node --experimental-strip-types check_deletion_contract.mjs [--reference-dir DIRECTORY]');
const variants = [['reconstructed', root]];
if (args.length) variants.push(['preserved-recovered-backend', resolve(args[1])]);
const output = {scope: 'Offline synthetic contract probe; no live authentication, deletion or network', variants: []};
for (const [label, directory] of variants) {
  const {createDeleteAccountHandler} = await import(pathToFileURL(resolve(directory, 'handler.ts')));
  const {createSupabaseDeletionAdapter} = await import(pathToFileURL(resolve(directory, 'supabase.ts')));
  const cases = [];
  for (const scenario of [
    {name: 'Google-only standard request', provider: 'google', identities: ['google'], body: {confirmed: true}, status: 401, error: 'apple_account_required'},
    {name: 'Email-only standard request', provider: 'email', identities: ['email'], body: {confirmed: true}, status: 401, error: 'apple_account_required'},
    {name: 'Google primary with linked Apple, standard request', provider: 'google', identities: ['google', 'apple'], body: {confirmed: true}, status: 400, error: 'deletion_confirmation_required'},
    {name: 'Apple without fresh code', provider: 'apple', identities: ['apple'], body: {confirmed: true}, status: 400, error: 'deletion_confirmation_required'},
    {name: 'Apple matching fresh code control', provider: 'apple', identities: ['apple'], body: {confirmed: true, authorizationCode: 'synthetic-code'}, status: 200},
  ]) {
    const effects = [];
    const standardSupported = label === 'reconstructed' && ['google', 'email'].includes(scenario.provider) && !scenario.identities.includes('apple');
    const expectedStatus = standardSupported ? 200 : scenario.status;
    const user = {id: 'synthetic-owner', is_anonymous: false, app_metadata: {provider: scenario.provider},
      identities: scenario.identities.map(provider => ({provider, user_id: 'synthetic-owner', identity_data: {sub: `synthetic-${provider}-subject`}}))};
    const adapter = createSupabaseDeletionAdapter({
      getUser: async token => { assert.equal(token, 'synthetic-token'); return {data: {user}, error: null}; },
      admin: {deleteUser: async (id, soft) => {assert.equal(id, user.id); assert.equal(soft, false); effects.push('deleteUser'); return {error: null};}},
    }, {from: bucket => {
      assert.equal(bucket, 'progress-photos');
      return {list: async id => {assert.equal(id, user.id); effects.push('listPhotos'); return {data: [], error: null};},
        remove: async () => {throw new Error('Empty fixture must not remove photos.');}};
    }});
    const handler = createDeleteAccountHandler({...adapter,
      claimAttempt: async id => {assert.equal(id, user.id); effects.push('claimAttempt'); return true;},
      exchangeAppleCode: async code => {assert.equal(code, 'synthetic-code'); effects.push('exchangeAppleCode'); return {subject: 'synthetic-apple-subject', refreshToken: 'synthetic-refresh'};},
      revokeAppleToken: async token => {assert.equal(token, 'synthetic-refresh'); effects.push('revokeAppleToken');},
    });
    const result = await handler(new Request('https://example.invalid/delete-account', {method: 'POST',
      headers: {authorization: 'Bearer synthetic-token'}, body: JSON.stringify(scenario.body)}));
    const body = await result.json();
    assert.equal(result.status, expectedStatus, scenario.name);
    assert.deepEqual(body, expectedStatus === 200 ? {deleted: true} : {error: scenario.error}, scenario.name);
    assert.deepEqual(effects, standardSupported ? ['claimAttempt', 'listPhotos', 'deleteUser'] : expectedStatus === 200
      ? ['claimAttempt', 'exchangeAppleCode', 'revokeAppleToken', 'listPhotos', 'deleteUser'] : [], scenario.name);
    cases.push({name: scenario.name, status: result.status, response: body, syntheticServiceEffects: effects});
  }
  const sourceHashes = {};
  for (const file of ['handler.ts', 'supabase.ts']) {
    sourceHashes[file] = createHash('sha256').update(await readFile(resolve(directory, file))).digest('hex');
  }
  output.variants.push({label, sourceHashes, cases});
}
console.log(JSON.stringify(output, null, 2));
