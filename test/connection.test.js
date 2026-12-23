import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { handleConnected } from '../src/connection.js';

test('a Gladys error after the connection does not escape the listener', async () => {
  const gladys = createFakeGladys({ config: { client_id: 'cid' } });
  const read = gladys.getConfig.bind(gladys);
  let reads = 0;
  gladys.getConfig = async () => {
    reads += 1;
    if (reads > 1) throw new Error('GET /config failed (503)');
    return read();
  };
  const configs = [];
  let inits = 0;
  handleConnected(
    gladys,
    (config) => configs.push(config),
    async () => {
      inits += 1;
      throw new Error('POST /connection-status failed (429)');
    },
  );
  await gladys.connect();
  assert.equal(reads, 2);
  assert.equal(inits, 1);
  // The configuration the SDK read before emitting 'connected' is kept.
  assert.equal(configs[0].client_id, 'cid');
});
