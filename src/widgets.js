// Dashboard widget `feeders_status`: food level, slow feed and a "Feed now"
// shortcut per feeder (a widget content holds at most 4 buttons).

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FOOD_LEVEL } from './petsafe.js';
import { t } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const FEEDERS_STATUS_WIDGET = 'feeders_status';
const FEED_ACTION = 'feed';
const MAX_BUTTONS = 4;

const LEVELS = {
  [FOOD_LEVEL.FULL]: { value: t('OK', 'OK', 'OK', 'OK'), color: WIDGET_COLORS.SUCCESS },
  [FOOD_LEVEL.LOW]: {
    value: t('Low', 'Bas', 'Niedrig', 'Bajo'),
    color: WIDGET_COLORS.WARNING,
  },
  [FOOD_LEVEL.EMPTY]: {
    value: t('Empty', 'Vide', 'Leer', 'Vacío'),
    color: WIDGET_COLORS.DANGER,
  },
};

export const WIDGETS = {
  [FEEDERS_STATUS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${FEEDERS_STATUS_WIDGET}`);
      const feeders = (await service.loadFeeders()).slice(0, MAX_BUTTONS);
      if (feeders.length === 0) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: t(
                'No feeder found: check the configuration.',
                'Aucun distributeur : vérifiez la configuration.',
                'Kein Futterautomat gefunden: Konfiguration prüfen.',
                'Ningún comedero: revise la configuración.',
              ),
            },
          ],
        };
      }
      const externalId = (feeder) => gladys.externalIds('feeder', feeder.id).device;
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'status',
            items: feeders.flatMap((feeder) => [
              {
                label: `${feeder.name}`.slice(0, 24),
                icon: 'package',
                ...LEVELS[feeder.foodLevel],
              },
            ]),
          },
          ...feeders.map((feeder) => ({
            type: 'button',
            label: t(
              `Feed ${feeder.name}`.slice(0, 24),
              `Nourrir ${feeder.name}`.slice(0, 24),
              `Füttern ${feeder.name}`.slice(0, 24),
              `Dar ${feeder.name}`.slice(0, 24),
            ),
            icon: 'utensils',
            style: 'primary',
            action: {
              key: `${FEED_ACTION}_${feeder.id}`.slice(0, 64),
              params: { device: externalId(feeder) },
            },
          })),
        ],
      };
    },

    async action(gladys, { actionKey, params, service }) {
      logger.info(`onWidgetAction <- ${FEEDERS_STATUS_WIDGET}.${actionKey}`);
      // One action key per button (the content refuses duplicates).
      if (!actionKey.startsWith(`${FEED_ACTION}_`)) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await service.feed(params.device);
      return t('Meal dispensed.', 'Repas distribué.', 'Mahlzeit ausgegeben.', 'Comida servida.');
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
