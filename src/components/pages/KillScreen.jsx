import CountdownBar from '../home/CountdownBar';

/* All a visitor sees while the Sys Admin kill switch is on: the time left to the fest */
export default function KillScreen({ targetIso }) {
  return (
    <main className="kill-screen" data-lenis-prevent aria-label="Countdown to the fest">
      <CountdownBar targetIso={targetIso} />
    </main>
  );
}
