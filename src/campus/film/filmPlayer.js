/*
 * One of our recorded films (npm run film) over the campus. It loads at once, unseen, and
 * waits for go(). Then it starts as soon as the network is quick enough to play it to the
 * end, and tells the sound when the wings strike. go() takes:
 *
 *   hold    ms it waits at least before it starts
 *   wait    ms after which a film that has not started is given up
 *   flaps   [second, force, distance] of every wing stroke; bell: the second it rings
 *   calls   [second, distance] of every chirp, see callTimes
 *   sound   () => the player of the sounds, while they are on
 *   marks   [[second, fn]] to call on the way
 *   onStart, onEnd (played), onLost (will not play, or waits too long for the network)
 */
import { ownCopy } from '../../lib/media';

const MOST_STALLED_MS = 4000;

/*
 * When the sparrow calls, [second, how far away]: as it sets off, while it glides between
 * two bouts of wing strokes, now and then in a long bout, and when it has arrived.
 */
export function callTimes(flaps, last) {
  if (!flaps.length) return [];
  const calls = [[Math.max(0.1, flaps[0][0] - 0.35), flaps[0][2]]];
  const since = (at) => at - calls[calls.length - 1][0];
  flaps.forEach(([at, , far], i) => {
    const rest = i + 1 < flaps.length ? flaps[i + 1][0] - at : 0;
    if ((rest > 0.5 && since(at) > 1.3) || since(at) > 1.9) calls.push([at + 0.12, far]);
  });
  const end = flaps[flaps.length - 1];
  const at = last ?? end[0] + 0.6;
  if (since(at) < 0.9) calls.pop();
  calls.push([at, end[2]]);
  return calls;
}

export function loadFilm(host, src) {
  const film = document.createElement('video');
  film.className = 'campus-stage__film';
  film.muted = true;
  film.playsInline = true;
  film.disablePictureInPicture = true;
  film.preload = 'auto';
  let plan = null;
  let ahead = []; // [second, fn], what is still to come
  let opened = 0;
  let broken = false;
  let over = false;
  let rolling = false;
  let smooth = false;
  let canPlayAt = 0;
  let stalledAt = 0;
  let next = 0;
  let watch = 0;

  const finish = (how) => {
    if (over) return;
    over = true;
    clearInterval(watch);
    plan?.[how]?.();
  };
  const reach = (at) => {
    for (; next < ahead.length && ahead[next][0] <= at && !over; next += 1) ahead[next][1](at - ahead[next][0]);
  };
  const roll = async () => {
    rolling = true;
    try {
      await film.play();
      if (!over) plan.onStart?.();
    } catch {
      finish('onLost'); // a phone that saves its battery does not start films by itself
    }
  };
  film.addEventListener('canplaythrough', () => (smooth = true), { once: true });
  film.addEventListener('error', () => {
    const own = !rolling && !over && ownCopy(film.src);
    if (own) {
      loadedFrom = performance.now();
      film.src = own;
    } else if (plan) finish('onLost');
    else broken = true;
  });
  film.addEventListener('waiting', () => (stalledAt ||= performance.now()));
  film.addEventListener('playing', () => (stalledAt = 0));
  film.addEventListener('ended', () => {
    reach(film.duration);
    finish('onEnd');
  });
  // Going on at this pace the rest is here before it is wanted (or the browser fetches no more)
  let loadedFrom = performance.now();
  const enough = (now) => {
    if (film.networkState === film.NETWORK_IDLE) return true;
    const { buffered, duration } = film;
    if (!buffered.length || !(duration > 0)) return false;
    const got = buffered.end(buffered.length - 1);
    const pace = got / ((now - loadedFrom) / 1000);
    // Some stretches are heavier than others: with little to spare a good part has to be here
    return pace > 2.5 || (got > Math.min(duration * 0.6, 5) && (duration - got) / pace < duration * 0.6);
  };
  const look = () => {
    const now = performance.now();
    if (!rolling) {
      if (film.readyState >= 3) canPlayAt ||= now;
      if (now - opened > plan.wait) finish('onLost');
      else if (now - opened >= (plan.hold || 0) && (smooth || (canPlayAt && now - canPlayAt > 600)) && enough(now)) roll();
      return;
    }
    if (stalledAt && !document.hidden && now - stalledAt > MOST_STALLED_MS) finish('onLost');
    else reach(film.currentTime);
  };
  film.src = src;
  host.append(film);

  return {
    film,
    go(how) {
      const { flaps = [], calls = [], bell = Infinity, marks = [], sound = () => null } = how;
      plan = how;
      ahead = [...flaps.map(([at, force, far]) => [at, (late) => late < 0.12 && sound()?.flap(force, far)]), ...calls.map(([at, far], i) => [at, (late) => late < 0.2 && sound()?.call(i, far)]), [bell, () => sound()?.bell()], ...marks].sort((a, b) => a[0] - b[0]);
      opened = performance.now();
      if (broken) finish('onLost');
      else watch = setInterval(look, 25);
    },
    // Takes it away, after `later` ms if its last picture should stay for a moment
    stop(later = 0) {
      finish();
      film.pause();
      const clear = () => {
        film.removeAttribute('src');
        film.load();
        film.remove();
      };
      if (later) setTimeout(clear, later);
      else clear();
    },
  };
}
