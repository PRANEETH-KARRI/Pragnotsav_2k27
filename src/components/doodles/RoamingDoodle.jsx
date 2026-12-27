import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DOODLES } from '.';
import DoodleArt from './DoodleArt';
import { createFlaskRainbow } from './flaskRainbow';
import { VB_H, VB_W, clamp } from './kit';
import useRoamer from './useRoamer';

const HIDE_KEY = 'pragnotsav-roamer-hidden';
const BLOCK_W = 26;
const BLOCK_H = 18;

export default function RoamingDoodle({ deptId, accent }) {
  const brain = DOODLES[deptId] || DOODLES.cse;
  const walkerRef = useRef(null);
  const poseRef = useRef(null);
  const reactRef = useRef(null);
  const hotRef = useRef(false);
  const moodRef = useRef({});
  const blocksRef = useRef([]);
  const rainbowCanvasRef = useRef(null);
  const rainbowRef = useRef(null);
  const clearTimer = useRef(0);

  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(HIDE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showBubble, setShowBubble] = useState(true);
  const [hot, setHot] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [mood, setMood] = useState({});
  const [look, setLook] = useState({ x: VB_W / 2, y: VB_H / 2 });
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    const t = setTimeout(() => setShowBubble(false), 6000);
    return () => clearTimeout(t);
  }, [deptId]);

  useEffect(() => {
    function clampBlocksToViewport() {
      if (!blocksRef.current.length) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.visualViewport?.height || window.innerHeight;
      const maxX = Math.max(12, vw - BLOCK_W - 12);
      const next = blocksRef.current.map((b) => ({
        ...b,
        x: clamp(b.x, 12, maxX),
        top: Math.min(b.top, vh - 6 - BLOCK_H),
      }));
      blocksRef.current = next;
      setBlocks(next);
    }
    window.addEventListener('resize', clampBlocksToViewport);
    return () => {
      clearTimeout(clearTimer.current);
      window.removeEventListener('resize', clampBlocksToViewport);
    };
  }, []);

  useEffect(() => {
    const canvas = rainbowCanvasRef.current;
    if (!canvas) return undefined;
    const rainbow = createFlaskRainbow(canvas);
    rainbowRef.current = rainbow;
    return () => {
      rainbow.dispose();
      rainbowRef.current = null;
    };
  }, [deptId, hidden]);

  const setHotBoth = useCallback((value) => {
    hotRef.current = value;
    setHot(value);
  }, []);

  /* Only re-render when a mood flag actually changes */
  const onMood = useCallback((patch) => {
    const cur = moodRef.current;
    const changed = Object.keys(patch).some((k) => cur[k] !== patch[k]);
    if (!changed) return;
    moodRef.current = { ...cur, ...patch };
    setMood(moodRef.current);
  }, []);

  const onLook = useCallback((x, y) => {
    setLook((prev) => (Math.abs(prev.x - x) < 2 && Math.abs(prev.y - y) < 2 ? prev : { x, y }));
  }, []);

  const onPress = useCallback(() => setShowBubble(false), []);

  const onTapped = useCallback(() => {
    setShowBubble(false);
    setClicks((n) => n + 1);
  }, []);

  /* Civil: blocks dropped by the crane stack up on the bottom of the screen */
  const commitBlocks = useCallback((next) => {
    blocksRef.current = next;
    setBlocks(next);
  }, []);

  const tumbleBlocks = useCallback(() => {
    if (!blocksRef.current.length) return;
    commitBlocks(blocksRef.current.map((b) => ({ ...b, tumble: true })));
    setTimeout(() => commitBlocks([]), 700);
  }, [commitBlocks]);

  const dropBlock = useCallback(
    (hx, hy) => {
      const cur = blocksRef.current;
      if (cur.some((b) => b.tumble)) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.visualViewport?.height || window.innerHeight;
      const rawCol = Math.round((hx - BLOCK_W / 2) / BLOCK_W) * BLOCK_W;
      const col = clamp(rawCol, 12, Math.max(12, vw - BLOCK_W - 12));
      const level = cur.filter((b) => b.x === col).length;
      if (cur.length >= 10 || level >= 6) {
        tumbleBlocks();
        return;
      }
      const top = vh - 6 - BLOCK_H * (level + 1);
      commitBlocks([...cur, { id: `${Date.now()}-${cur.length}`, x: col, top, fall: Math.max(0, top - hy) }]);
      clearTimeout(clearTimer.current);
      clearTimer.current = setTimeout(tumbleBlocks, 15000);
    },
    [commitBlocks, tumbleBlocks]
  );

  const handlers = useRoamer({
    brain,
    enabled: !hidden,
    elRef: walkerRef,
    poseRef,
    reactRef,
    hotRef,
    onMood,
    onLook,
    onPress,
    onTapped,
    dropBlock,
    rainbowRef,
  });

  function hide(e) {
    e.stopPropagation();
    setHidden(true);
    commitBlocks([]);
    try {
      sessionStorage.setItem(HIDE_KEY, '1');
    } catch {
      /* storage unavailable: hide for this view only */
    }
  }

  if (hidden) return null;

  return createPortal(
    <>
      {deptId === 'chemical' && <canvas ref={rainbowCanvasRef} className="doodle-rainbow" aria-hidden="true" />}
      {blocks.length > 0 && (
        <div className="doodle-blocks" aria-hidden="true" style={{ '--dept-accent': accent }}>
          {blocks.map((b) => (
            <span
              key={b.id}
              className={`doodle-block ${b.tumble ? 'is-tumbling' : ''}`}
              style={{ left: b.x, top: b.top, '--fall': `${b.fall}px` }}
            />
          ))}
        </div>
      )}
      <div
        ref={walkerRef}
        className={`doodle-roamer ${hot ? 'is-hot' : ''}`}
        data-dept={deptId}
        style={{ '--dept-accent': accent }}
      >
        {showBubble && <span className="doodle-roamer__bubble">{brain.bubble}</span>}
        <div
          className="doodle-roamer__body"
          role="button"
          tabIndex={0}
          aria-label={`${brain.label}: ${brain.bubble}`}
          style={brain.drag ? { touchAction: 'none' } : undefined}
          onPointerEnter={() => setHotBoth(true)}
          onPointerLeave={() => setHotBoth(false)}
          {...handlers}
        >
          <div ref={poseRef} className="doodle-pose">
            <div ref={reactRef} className="doodle-react">
              <DoodleArt Drawing={brain.Drawing} look={look} hot={hot} clicks={clicks} mood={mood} />
            </div>
          </div>
        </div>
        <button type="button" className="doodle-roamer__close" onClick={hide} aria-label="Hide the doodle">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 2 L10 10 M10 2 L2 10" />
          </svg>
        </button>
      </div>
    </>,
    document.body
  );
}
