import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
const { createApp } = await import('../src/app.js');

test('GET /health mengembalikan status ok', async () => {
  const res = await request(createApp()).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'destinesia-api');
  assert.ok(typeof res.body.db === 'string');
});

test('GET /api/v1 mengembalikan metadata API', async () => {
  const res = await request(createApp()).get('/api/v1');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(Array.isArray(res.body.data.endpoints));
  assert.ok(res.body.data.endpoints.includes('/destinations'));
});

test('route tidak dikenal mengembalikan envelope 404', async () => {
  const res = await request(createApp()).get('/tidak-ada');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});
