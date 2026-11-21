import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadProgressPhotos, saveProgressPhotos } from '../src/storage/progressPhotos.ts';

const key = 'test-account:progress-photos:v1';
const photo = { id: 'photo-1', uri: 'file:///private/photo.jpg', createdAt: '2026-11-20T00:00:00Z' };
function storage(raw) {
  return {
    raw,
    writes: 0,
    async getItem(requestedKey) { assert.equal(requestedKey, key); return this.raw; },
    async setItem(requestedKey, value) { assert.equal(requestedKey, key); this.raw = value; this.writes++; },
  };
}

test('missing photo metadata and an explicitly empty collection load normally', async () => {
  for (const raw of [null, '[]']) assert.deepEqual(await loadProgressPhotos(storage(raw), key), []);
});

test('valid local and remote-only photo references survive a load/save cycle', async () => {
  const photos = [photo, { ...photo, id: 'photo-2', uri: '', remotePath: 'test-account/photo-2.jpg' }];
  const saved = storage(JSON.stringify(photos));
  await saveProgressPhotos(saved, key, await loadProgressPhotos(saved, key));
  assert.deepEqual(JSON.parse(saved.raw), photos);
});

test('unreadable or partly invalid metadata cannot become a replacement empty/partial collection', async () => {
  for (const raw of ['', '{', 'null', '{}', '[null]', JSON.stringify([photo, { id: 'broken' }]),
    JSON.stringify([{ ...photo, remotePath: 42 }])]) {
    const saved = storage(raw);
    // Progress loads metadata before persisting migrated files. A failed load must
    // stop that sequence rather than authorize overwriting the stored collection.
    await assert.rejects(async () => {
      const loaded = await loadProgressPhotos(saved, key);
      await saveProgressPhotos(saved, key, loaded);
    }, /photo.*could not be read/i, raw);
    assert.equal(saved.raw, raw);
    assert.equal(saved.writes, 0);
  }
});

test('storage read failures propagate instead of authorizing an empty replacement', async () => {
  await assert.rejects(loadProgressPhotos({ getItem: async () => { throw new Error('storage unavailable'); } }, key), /storage unavailable/);
});
