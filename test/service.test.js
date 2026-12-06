import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createService } from '../src/service.js';
import { buildDevice, feederIdOf, FOOD_LOW_TRIGGER, FEATURE } from '../src/feeder.js';
import { normalizeConfig } from '../src/config.js';
import { FOOD_LEVEL } from '../src/petsafe.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ACTIONS } from '../src/actions.js';

const config = normalizeConfig({ client_id: 'c', refresh_token: 'r', meal_portions: 2 });

function setup(feeders = [{ id: 'f1', name: 'Kitchen', slowFeed: false, foodLevel: 0 }]) {
  const gladys = createFakeGladys();
  const calls = [];
  const state = { feeders };
  const client = {
    listFeeders: async () => state.feeders,
    feed: async (...args) => calls.push(['feed', ...args]),
    setSlowFeed: async (...args) => calls.push(['slow', ...args]),
  };
  return { gladys, calls, state, service: createService(gladys, config, { client }) };
}

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const device = buildDevice(createFakeGladys(), { id: 'f1', name: 'Kitchen' });
  assert.equal(device.features.length, 3);
  for (const f of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(f[key], undefined, `${f.external_id}.${key}`);
    }
  }
});

test('discover publishes one device per feeder, the id is the cloud id', async () => {
  const { gladys, service } = setup();
  await service.discover();
  const [device] = gladys.fake.discoveredDevices;
  assert.equal(feederIdOf(gladys, device.external_id), 'f1');
});

test('sync publishes states and fires food_low once per transition', async () => {
  const { gladys, service, state } = setup();
  await service.sync({ force: true });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  state.feeders = [{ id: 'f1', name: 'Kitchen', slowFeed: true, foodLevel: FOOD_LEVEL.LOW }];
  await service.sync({ force: true });
  await service.sync({ force: true });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, FOOD_LOW_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.level, 'low');
});

test('the feed button and the slow feed switch call the cloud', async () => {
  const { gladys, service, calls } = setup();
  const ids = gladys.externalIds('feeder', 'f1');
  await service.onSetValue({ external_id: ids.feature(FEATURE.FEED) }, 1);
  await service.onSetValue({ external_id: ids.feature(FEATURE.SLOW_FEED) }, 1);
  assert.deepEqual(calls, [
    ['feed', 'f1', 2, false],
    ['slow', 'f1', true],
  ]);
  await assert.rejects(service.onSetValue({ external_id: ids.feature(FEATURE.FOOD_LEVEL) }, 1));
});

test('scene actions feed and refresh', async () => {
  const { gladys, service, calls } = setup();
  const device = gladys.externalIds('feeder', 'f1').device;
  assert.deepEqual(
    await SCENE_ACTIONS.feed_now(gladys, { fields: { device, portions: 3 }, service, config }),
    { dispensed: true, portions: 3 },
  );
  assert.deepEqual(calls[0], ['feed', 'f1', 3, false]);
  assert.deepEqual(await SCENE_ACTIONS.refresh_feeders(gladys, { service }), { feeders: 1 });
  await assert.rejects(
    SCENE_ACTIONS.feed_now(gladys, { fields: { device: 'ext:x:feeder:nope' }, service, config }),
  );
});

test('test_connection reports the number of feeders', async () => {
  const { gladys, service } = setup();
  const message = await ACTIONS.test_connection(gladys, { service, config });
  assert.match(message.en, /1 feeder/);
  const none = await ACTIONS.test_connection(gladys, { service, config: normalizeConfig() });
  assert.match(none.en, /Fill in/);
});
