// -----------------------------------------------------------------------------
// PetSafe Smart Feed cloud client.
//
// Authentication: PetSafe uses an AWS Cognito user pool. The user gives a
// Cognito app client id and a refresh token (see docs); this client exchanges
// the refresh token for a short-lived id token, cached until it expires. The
// password never reaches the integration. `fetch` is injected so the tests
// never touch the network. Never log tokens.
// -----------------------------------------------------------------------------

export const API_BASE = 'https://platform.cloud.petsafe.net/smart-feed/';
export const COGNITO_URL = 'https://cognito-idp.us-east-1.amazonaws.com/';

// `fetch` alone waits up to 5 minutes for a silent server: every request
// gives up after this delay.
export const REQUEST_TIMEOUT_MS = 15_000;

// food_low_status reported by the feeder.
export const FOOD_LEVEL = { FULL: 0, LOW: 1, EMPTY: 2 };

export class PetsafeError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'PetsafeError';
    this.status = status;
  }
}

/** Normalize a feeder as returned by the cloud into the shape the code uses. */
export function normalizeFeeder(raw) {
  const settings = raw.settings ?? {};
  const data = raw.data ?? {};
  const level = Number(data.food_low_status ?? FOOD_LEVEL.FULL);
  return {
    // `thing_name` is the unique, stable id of the feeder: never its label.
    id: String(raw.thing_name ?? raw.id),
    name: settings.friendly_name || String(raw.thing_name ?? raw.id),
    slowFeed: Boolean(settings.slow_feed),
    foodLevel: [FOOD_LEVEL.FULL, FOOD_LEVEL.LOW, FOOD_LEVEL.EMPTY].includes(level)
      ? level
      : FOOD_LEVEL.FULL,
  };
}

export function createClient(config, { fetchImpl = fetch, now = Date.now } = {}) {
  let idToken = null;
  let expiresAt = 0;

  async function getToken() {
    if (idToken && now() < expiresAt - 60_000) {
      return idToken;
    }
    const response = await fetchImpl(COGNITO_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
      },
      body: JSON.stringify({
        AuthFlow: 'REFRESH_TOKEN_AUTH',
        ClientId: config.client_id,
        AuthParameters: { REFRESH_TOKEN: config.refresh_token },
      }),
    });
    if (!response.ok) {
      throw new PetsafeError('PetSafe authentication failed', response.status);
    }
    const result = (await response.json()).AuthenticationResult;
    if (!result?.IdToken) {
      throw new PetsafeError('PetSafe authentication returned no token', response.status);
    }
    idToken = result.IdToken;
    expiresAt = now() + Number(result.ExpiresIn ?? 3600) * 1000;
    return idToken;
  }

  async function request(method, path, body) {
    const response = await fetchImpl(new URL(path, API_BASE), {
      method,
      headers: { token: await getToken(), 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        idToken = null; // force a new token at the next call
      }
      throw new PetsafeError(`PetSafe request failed: ${method} ${path}`, response.status);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  return {
    async listFeeders() {
      const raw = await request('GET', 'feeders');
      return (Array.isArray(raw) ? raw : (raw?.feeders ?? [])).map(normalizeFeeder);
    },
    /** Dispense `portions` portions of 1/8 cup. */
    feed(feederId, portions, slowFeed) {
      return request('POST', `feeders/${encodeURIComponent(feederId)}/meals`, {
        amount: portions,
        slow_feed: Boolean(slowFeed),
      });
    },
    setSlowFeed(feederId, enabled) {
      return request('PUT', `feeders/${encodeURIComponent(feederId)}/settings/slow_feed`, {
        value: Boolean(enabled),
      });
    },
  };
}
