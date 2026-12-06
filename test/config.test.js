import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, isConfigured } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces and clamps numbers coming from a form', () => {
  const config = normalizeConfig({ meal_portions: '3', poll_frequency: '10' });
  assert.equal(config.meal_portions, 3);
  assert.equal(config.poll_frequency, 60);
  assert.equal(normalizeConfig({ meal_portions: 99 }).meal_portions, 16);
  assert.equal(normalizeConfig({ meal_portions: 'x' }).meal_portions, 1);
});

test('isConfigured needs both credentials', () => {
  assert.equal(isConfigured(normalizeConfig({ client_id: 'a' })), false);
  assert.equal(isConfigured(normalizeConfig({ client_id: ' a ', refresh_token: 'b' })), true);
});
