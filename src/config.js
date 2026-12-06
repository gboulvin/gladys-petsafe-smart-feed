// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. `DEFAULT_CONFIG` must stay consistent with the manifest
// defaults (checked by test/manifest.test.js).
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  client_id: '',
  refresh_token: '',
  // Portions (1/8 cup each) dispensed by the "feed" button and the scene action.
  meal_portions: 1,
  // Seconds between two reads of the cloud. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

export const MAX_PORTIONS = 16;

const clampInt = (value, min, max, fallback) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    client_id: String(raw.client_id ?? '').trim(),
    refresh_token: String(raw.refresh_token ?? '').trim(),
    meal_portions: clampInt(raw.meal_portions, 1, MAX_PORTIONS, DEFAULT_CONFIG.meal_portions),
    poll_frequency: clampInt(raw.poll_frequency, 60, 3600, DEFAULT_CONFIG.poll_frequency),
  };
}

export const isConfigured = (config) => Boolean(config.client_id && config.refresh_token);
