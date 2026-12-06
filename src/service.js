// -----------------------------------------------------------------------------
// Runtime glue: one cloud client per configuration, a short cache of the
// feeders (a poll of N devices must cost ONE cloud call), and the commands.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { MAX_PORTIONS, isConfigured } from './config.js';
import { FEATURE, buildDevice, feederIdOf, publishFeeders } from './feeder.js';
import { createClient } from './petsafe.js';

const logger = createLogger({ name: 'service' });

const CACHE_MS = 30_000;

export function createService(gladys, config, options = {}) {
  const client = options.client ?? createClient(config);
  const levels = new Map();
  let cache = { at: 0, feeders: [] };

  async function loadFeeders({ force = false } = {}) {
    if (!isConfigured(config)) {
      return [];
    }
    if (!force && Date.now() - cache.at < CACHE_MS) {
      return cache.feeders;
    }
    cache = { at: Date.now(), feeders: await client.listFeeders() };
    return cache.feeders;
  }

  async function discover() {
    const feeders = await loadFeeders({ force: true });
    await gladys.publishDiscoveredDevices(feeders.map((feeder) => buildDevice(gladys, feeder)));
    return feeders;
  }

  async function sync({ force = false } = {}) {
    const feeders = await loadFeeders({ force });
    await publishFeeders(gladys, feeders, levels);
    return feeders;
  }

  // Feed command: the feeder id comes from a device external_id.
  async function feed(externalId, portions = config.meal_portions) {
    const id = feederIdOf(gladys, externalId);
    const count = Math.min(MAX_PORTIONS, Math.max(1, Math.round(Number(portions))));
    const feeder = (await loadFeeders()).find((f) => f.id === id);
    if (!id || !feeder) {
      throw new Error(`Unknown feeder: ${externalId}`);
    }
    logger.info(`Feeding ${id}: ${count} portion(s)`);
    await client.feed(id, count, feeder.slowFeed);
    return count;
  }

  async function setSlowFeed(externalId, enabled) {
    const id = feederIdOf(gladys, externalId);
    if (!id) {
      throw new Error(`Unknown feeder: ${externalId}`);
    }
    await client.setSlowFeed(id, enabled);
    cache.at = 0;
  }

  // Gladys polls once a minute at most; honour the slower user interval.
  const lastSync = { at: 0 };
  async function poll() {
    const due = Date.now() - lastSync.at >= config.poll_frequency * 1000 - 30_000;
    if (!due) {
      return false;
    }
    await sync({ force: true });
    lastSync.at = Date.now();
    return true;
  }

  async function onSetValue(feature, value) {
    if (feature.external_id.endsWith(`:${FEATURE.FEED}`)) {
      await feed(feature.external_id.slice(0, -FEATURE.FEED.length - 1));
    } else if (feature.external_id.endsWith(`:${FEATURE.SLOW_FEED}`)) {
      await setSlowFeed(
        feature.external_id.slice(0, -FEATURE.SLOW_FEED.length - 1),
        Number(value) === 1,
      );
      await gladys.publishState(feature.external_id, Number(value) === 1 ? 1 : 0);
    } else {
      throw new Error(`Feature is read-only: ${feature.external_id}`);
    }
  }

  return { loadFeeders, discover, sync, feed, setSlowFeed, poll, onSetValue };
}
