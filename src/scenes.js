// Scene actions (manifest `scene_actions`), registered by index.js.
// The `food_low` trigger is fired by src/feeder.js when a poll sees the
// transition; never fire an event as a consequence of an action (loop).

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async feed_now(gladys, { fields, service, config }) {
    logger.info(`Scene action feed_now <- ${fields.device}`);
    const portions = await service.feed(fields.device, fields.portions ?? config.meal_portions);
    return { dispensed: true, portions };
  },
  async refresh_feeders(gladys, { service }) {
    const feeders = await service.sync({ force: true });
    return { feeders: feeders.length };
  },
};
