/*
 * Hand-drawn doodle buddies, one per department, shown only on that department's own page. Each one has
 * its own file with its drawing and its own way to play:
 *
 *   CSE       robot        follows your cursor like a pet, waves when tapped
 *   CSM       AI chat buddy floats around the screen, follows your cursor, looks at you, tap = burst
 *   MECH      race car     drag it back and let go to launch it (tap = rev + zoom), faces your cursor
 *   ECE       satellite    orbits your cursor; dish tracks you; tap = signal burst
 *   EEE       battery      press and hold to charge, release to ricochet around
 *   CHEMICAL  flask        bounces with gravity; hold it, or tap it a few times, and a rainbow pours out
 *   IT        paper plane  flies away from your cursor; catch it to make it loop
 *   CSD       data drone   hovers across the screen, scans your cursor, tap = spin wobble
 *   CIVIL     crane truck  drives along the floor; tap drops blocks that stack, turns toward you
 *
 * A drawing lives in a 160 x 100 viewBox. `look` is the cursor position in those units (it can be
 * outside the box), `hot` means the pointer is on it, `mood` is a small bag of flags the doodle sets.
 *
 * Each doodle moves itself. State `s` holds position (s.x, s.y = top-left in viewport px) plus pose
 * (ox, oy, rot, sx, sy, facing). `c` is the context:
 *   c.b      bounds for the top-left corner { minX, maxX, minY, maxY }
 *   c.w/c.h  doodle size, c.vw/c.vh viewport size
 *   c.mouse  { x, y, recent } (viewport px)
 *   c.scroll { dy, vy, scrolling } of the page
 *   c.hot    pointer is on the doodle
 *   c.mood() set drawing flags, c.react() play a reaction, c.dropBlock(),
 *   c.rainbow the flask's rainbow (chemical only)
 * Optional: down/move/up for press-and-drag, key for keyboard activation.
 */
import chemical from './chemical';
import civil from './civil';
import csd from './csd';
import cse from './cse';
import csm from './csm';
import ece from './ece';
import eee from './eee';
import it from './it';
import mech from './mech';

export const DOODLES = { cse, csm, mech, ece, eee, chemical, it, csd, civil };
