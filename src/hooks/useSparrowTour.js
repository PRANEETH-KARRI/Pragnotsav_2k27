import { useCallback, useRef, useState } from 'react';
import { loadDepartmentPage } from '../lib/loadDepartmentPage';

/*
 * The sparrow on its way to a department or back. tour is { id, back, soft, phase }, with the phase
 * wait, fly or there; null when it does not fly. tourRef has the same at once, for the handlers.
 */
export default function useSparrowTour({ stageRef, lenisRef, departments, activeBranchId, sidePage }) {
  const [tour, setTour] = useState(null);
  const tourRef = useRef(null);
  const tourSwapRef = useRef(null);
  const tourTimers = useRef([]);

  const changeTour = useCallback((next) => {
    tourRef.current = next;
    setTour(next);
  }, []);
  const closeTour = useCallback(() => {
    tourTimers.current.forEach(clearTimeout);
    tourTimers.current = [];
    tourSwapRef.current = null;
    stageRef.current?.endTour();
    changeTour(null);
    lenisRef.current?.start();
  }, [changeTour, stageRef, lenisRef]);
  // The wings are open, or it is back beside the lamp (or the flight is skipped, or its film does
  // not come): the title screen falls over the sparrow, and the page changes behind it
  const landTour = useCallback(() => {
    const now = tourRef.current;
    if (!now || now.phase !== 'fly') return;
    if (now.back) {
      tourSwapRef.current?.();
      tourSwapRef.current = null;
    }
    changeTour({ ...now, phase: 'there' });
    now.plain(closeTour);
  }, [changeTour, closeTour]);
  // The colours are out: its logo comes up under the bird
  const handleTourLogo = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase === 'fly') changeTour({ ...now, logo: true });
  }, [changeTour]);
  // Home again: the department page stays until the film of the way back can be seen
  const handleTourGo = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase !== 'wait') return;
    changeTour({ ...now, phase: 'fly' });
    tourTimers.current.push(
      setTimeout(() => {
        tourSwapRef.current?.();
        tourSwapRef.current = null;
      }, 420)
    );
  }, [changeTour]);
  // The film does not come: the title screen at once
  const handleTourLost = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase === 'wait') {
      closeTour();
      now.plain();
    } else landTour();
  }, [closeTour, landTour]);
  const startTour = useCallback(
    (id, back, swap, plain) => {
      if (tourRef.current || !stageRef.current?.canTour(id)) return false;
      loadDepartmentPage().catch(() => {});
      const logo = departments.find((d) => d.id === id)?.logo;
      if (logo) new Image().src = logo;
      lenisRef.current?.stop();
      // Down the page or on another page the picture has to fade in first
      if (back) tourRef.current = { id, back, soft: true, phase: 'wait', plain };
      else changeTour({ id, back, soft: sidePage || window.scrollY > window.innerHeight * 0.4, phase: 'fly', plain });
      tourSwapRef.current = swap;
      stageRef.current.tour(id, back);
      return true;
    },
    [changeTour, departments, sidePage, stageRef, lenisRef]
  );

  // Pointing at a department already loads the flight there
  const warmTimer = useRef(0);
  const warmTour = useCallback(
    (event) => {
      clearTimeout(warmTimer.current);
      const id = event.target.closest?.('[data-flight]')?.dataset.flight;
      if (!id) return;
      const load = () => (id === 'home' ? activeBranchId && stageRef.current?.warmTour(activeBranchId, true) : !activeBranchId && stageRef.current?.warmTour(id));
      // Not everything the mouse passes over, nor what a finger touches to scroll (pointercancel)
      warmTimer.current = setTimeout(load, event.pointerType === 'touch' ? 130 : 90);
    },
    [activeBranchId, stageRef]
  );
  const stopWarming = () => clearTimeout(warmTimer.current);

  // What the stage tells while it flies
  const stageEvents = { onTourGo: handleTourGo, onTourLogo: handleTourLogo, onTour: landTour, onTourLost: handleTourLost };
  return { tour, tourRef, startTour, closeTour, landTour, warmTour, stopWarming, stageEvents };
}
