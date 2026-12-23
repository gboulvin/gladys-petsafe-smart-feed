// -----------------------------------------------------------------------------
// Entry point: SDK wiring only. Handlers are registered BEFORE connect().
// The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN and
// GLADYS_INTEGRATION_SELECTOR from the environment.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { ACTIONS } from './src/actions.js';
import { isConfigured, normalizeConfig } from './src/config.js';
import { handleConnected } from './src/connection.js';
import { t } from './src/i18n.js';
import { createService } from './src/service.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

let config = normalizeConfig();
let service = createService(gladys, config);

// Rebuild the service (and its cloud client) from the current configuration,
// publish the devices and report the application-level status.
async function initialize() {
  service = createService(gladys, config);
  if (!isConfigured(config)) {
    await gladys.setConnectionStatus(
      false,
      t(
        'Fill in the PetSafe client id and refresh token.',
        "Renseignez l'identifiant client et le jeton de rafraîchissement PetSafe.",
        'Client-ID und Refresh-Token von PetSafe eintragen.',
        'Indique el id de cliente y el token de actualización de PetSafe.',
      ),
    );
    return;
  }
  try {
    await service.discover();
    await service.sync();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('PetSafe initialization failed', err.message);
    await gladys.setConnectionStatus(
      false,
      t(
        'Cannot reach PetSafe: check the credentials.',
        'PetSafe est injoignable : vérifiez les identifiants.',
        'PetSafe nicht erreichbar: Zugangsdaten prüfen.',
        'No se puede acceder a PetSafe: revise las credenciales.',
      ),
    );
  }
  refreshWidgets(gladys);
}

gladys.onScanRequest(async () => {
  await service.discover();
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await service.onSetValue(feature, value);
});

gladys.onPoll(async (device) => {
  if (!(await service.poll())) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { config, service }));
}

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, service }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, service }));
  gladys.onWidgetAction(widgetKey, (actionKey, params) =>
    widget.action(gladys, { actionKey, params, config, service }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await initialize();
});

handleConnected(
  gladys,
  (raw) => {
    config = normalizeConfig(raw);
  },
  () => initialize(),
);

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Petsafe Smart Feed integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
