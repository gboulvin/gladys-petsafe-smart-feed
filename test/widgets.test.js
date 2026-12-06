import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { WIDGETS, FEEDERS_STATUS_WIDGET } from '../src/widgets.js';

const gladys = createFakeGladys();
const widget = WIDGETS[FEEDERS_STATUS_WIDGET];
const feeders = [
  { id: 'f1', name: 'Kitchen', slowFeed: false, foodLevel: 0 },
  { id: 'f2', name: 'Garage with a very long name', slowFeed: false, foodLevel: 2 },
];
const fed = [];
const service = { loadFeeders: async () => feeders, feed: async (d) => fed.push(d) };

test('the content is valid and has one feed button per feeder', async () => {
  const content = await widget.get(gladys, { service });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components.filter((c) => c.type === 'button').length, 2);
});

test('the empty state is valid too', async () => {
  const content = await widget.get(gladys, { service: { loadFeeders: async () => [] } });
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the feed button dispenses and answers a toast', async () => {
  const content = await widget.get(gladys, { service });
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: action.key,
    params: action.params,
    service,
  });
  assert.ok(message.en && message.fr && message.de && message.es);
  assert.deepEqual(fed, [action.params.device]);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, service }));
});
