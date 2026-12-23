import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient, normalizeFeeder, FOOD_LEVEL } from '../src/petsafe.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ client_id: 'cid', refresh_token: 'rt' });
const json = (body, status = 200) => ({
  ok: status < 400,
  status,
  json: async () => body,
  text: async () => (body === null ? '' : JSON.stringify(body)),
});

function fakeFetch(feeders = []) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes('cognito')) {
      return json({ AuthenticationResult: { IdToken: 'idt', ExpiresIn: 3600 } });
    }
    return json(feeders);
  };
  return { fetchImpl, calls };
}

test('normalizeFeeder maps the cloud payload', () => {
  const feeder = normalizeFeeder({
    thing_name: 'abc',
    settings: { friendly_name: 'Kitchen', slow_feed: true },
    data: { food_low_status: 1 },
  });
  assert.deepEqual(feeder, {
    id: 'abc',
    name: 'Kitchen',
    slowFeed: true,
    foodLevel: FOOD_LEVEL.LOW,
  });
  assert.equal(normalizeFeeder({ thing_name: 'x', data: { food_low_status: 9 } }).foodLevel, 0);
});

test('listFeeders authenticates once and caches the token', async () => {
  const { fetchImpl, calls } = fakeFetch([{ thing_name: 'a' }]);
  const client = createClient(config, { fetchImpl });
  assert.equal((await client.listFeeders()).length, 1);
  await client.listFeeders();
  assert.equal(calls.filter((c) => c.url.includes('cognito')).length, 1);
  assert.equal(calls.at(-1).init.headers.token, 'idt');
  assert.equal(JSON.parse(calls[0].init.body).AuthParameters.REFRESH_TOKEN, 'rt');
});

test('feed posts the amount, errors carry the status and never the token', async () => {
  const { fetchImpl, calls } = fakeFetch();
  const client = createClient(config, { fetchImpl });
  await client.feed('abc', 2, true);
  const call = calls.at(-1);
  assert.match(call.url, /feeders\/abc\/meals$/);
  assert.deepEqual(JSON.parse(call.init.body), { amount: 2, slow_feed: true });

  const failing = createClient(config, {
    fetchImpl: async (url) =>
      String(url).includes('cognito')
        ? json({ AuthenticationResult: { IdToken: 'secret-token' } })
        : json(null, 403),
  });
  await assert.rejects(failing.feed('abc', 1), (err) => {
    assert.equal(err.status, 403);
    assert.ok(!err.message.includes('secret-token'));
    return true;
  });
});

test('a refused authentication throws', async () => {
  const client = createClient(config, { fetchImpl: async () => json({}, 400) });
  await assert.rejects(client.listFeeders(), { name: 'PetsafeError', status: 400 });
});

test('every request carries a deadline', async () => {
  const { fetchImpl, calls } = fakeFetch([{ thing_name: 'a' }]);
  await createClient(config, { fetchImpl }).listFeeders();
  assert.equal(calls.length, 2);
  for (const call of calls) {
    assert.ok(call.init.signal instanceof AbortSignal);
  }
});
