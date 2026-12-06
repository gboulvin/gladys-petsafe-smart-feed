// Manifest actions (buttons of the Configuration screen), keyed by `key`.

import { isConfigured } from './config.js';
import { t } from './i18n.js';

export const ACTIONS = {
  async test_connection(gladys, { service, config }) {
    if (!isConfigured(config)) {
      return t(
        'Fill in the client id and the refresh token first.',
        "Renseignez d'abord l'identifiant client et le jeton.",
        'Zuerst Client-ID und Token eintragen.',
        'Primero indique el id de cliente y el token.',
      );
    }
    const feeders = await service.discover();
    return t(
      `Connected: ${feeders.length} feeder(s) found.`,
      `Connecté : ${feeders.length} distributeur(s) trouvé(s).`,
      `Verbunden: ${feeders.length} Futterautomat(en) gefunden.`,
      `Conectado: ${feeders.length} comedero(s) encontrado(s).`,
    );
  },
};
