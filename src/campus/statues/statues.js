import { collector } from '../places/mainGate.js';
import { buildSaraswati } from './saraswati.js';
import { buildMandapam } from './shrine.js';
import { buildShiva } from './shiva.js';
import { buildVinayaka } from './vinayaka.js';

/* The statues and the stone shrine, each as one geometry at its own origin. Nothing here needs the page, so it can run in a worker. */
const MAKERS = { saraswati: buildSaraswati, vinayaka: buildVinayaka, shiva: buildShiva, mandapam: buildMandapam };

export function shapeStatue(name, mobile) {
  const pieces = collector();
  MAKERS[name](pieces, { mobile });
  return pieces.merge();
}
