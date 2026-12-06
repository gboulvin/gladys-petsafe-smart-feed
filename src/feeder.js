// -----------------------------------------------------------------------------
// One Gladys device per PetSafe feeder (discovered from the cloud account).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { FOOD_LEVEL } from './petsafe.js';

export const DEVICE_TYPE = 'feeder';
export const FOOD_LOW_TRIGGER = 'food_low';

export const FEATURE = { FEED: 'feed', SLOW_FEED: 'slow_feed', FOOD_LEVEL: 'food_level' };

// The feeder only reports full / low / empty: approximate percentages.
export const FOOD_PERCENT = {
  [FOOD_LEVEL.FULL]: 100,
  [FOOD_LEVEL.LOW]: 25,
  [FOOD_LEVEL.EMPTY]: 0,
};

export function buildDevice(gladys, feeder) {
  const ids = gladys.externalIds(DEVICE_TYPE, feeder.id);
  return {
    name: feeder.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Feed',
        external_id: ids.feature(FEATURE.FEED),
        category: DEVICE_FEATURE_CATEGORIES.BUTTON,
        type: DEVICE_FEATURE_TYPES.BUTTON.CLICK,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: false,
      },
      {
        name: 'Slow feed',
        external_id: ids.feature(FEATURE.SLOW_FEED),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
      },
      {
        name: 'Food level',
        external_id: ids.feature(FEATURE.FOOD_LEVEL),
        category: DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
        type: DEVICE_FEATURE_TYPES.LEVEL_SENSOR.LIQUID_LEVEL_PERCENT,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** Find the feeder id behind a device or feature external_id. */
export function feederIdOf(gladys, externalId) {
  const prefix = gladys.externalIds(DEVICE_TYPE, '').device;
  return externalId.startsWith(prefix) ? externalId.slice(prefix.length).split(':')[0] : null;
}

/**
 * Publish the states of the feeders and fire `food_low` once per transition
 * to low/empty (never on every poll). `previous` is the Map of the last
 * known levels, updated in place.
 */
export async function publishFeeders(gladys, feeders, previous) {
  const states = [];
  for (const feeder of feeders) {
    const ids = gladys.externalIds(DEVICE_TYPE, feeder.id);
    states.push(
      {
        device_feature_external_id: ids.feature(FEATURE.SLOW_FEED),
        state: feeder.slowFeed ? 1 : 0,
      },
      {
        device_feature_external_id: ids.feature(FEATURE.FOOD_LEVEL),
        state: FOOD_PERCENT[feeder.foodLevel],
      },
    );
  }
  if (states.length > 0) {
    await gladys.publishChangedStates(states);
  }
  for (const feeder of feeders) {
    const before = previous.get(feeder.id);
    previous.set(feeder.id, feeder.foodLevel);
    if (
      before !== undefined &&
      before === FOOD_LEVEL.FULL &&
      feeder.foodLevel !== FOOD_LEVEL.FULL
    ) {
      await gladys.publishSceneEvent(FOOD_LOW_TRIGGER, {
        device: gladys.externalIds(DEVICE_TYPE, feeder.id).device,
        level: feeder.foodLevel === FOOD_LEVEL.EMPTY ? 'empty' : 'low',
      });
    }
  }
}
