import CountdownBar from '../home/CountdownBar';

/* All a visitor sees while the Sys Admin kill switch is on: the name of the fest and the time left to it */
export default function KillScreen({ name, targetIso }) {
  return (
    <main className="kill-screen" data-lenis-prevent aria-label={`Countdown to ${name}`}>
      <h1 className="kill-screen__name">{name}</h1>
      <CountdownBar targetIso={targetIso} />
    </main>
  );
}
