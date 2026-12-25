import { useMemo } from 'react';
import { ArrowRight, Calendar, CalendarPlus, RotateCcw } from 'lucide-react';
import { useContent } from '../../content/ContentContext';
import { buildCalendarUrl } from '../../lib/calendarUrl';
import CountdownBar from './CountdownBar';

/* The first screen, over the campus. living: the 3D is there, with the bird in it */
export default function Hero({ introDone, living, birdSpot, onReplayIntro, onGreetBird }) {
  const { content } = useContent();
  const { meta, departments, scheduleDays } = content;
  const calendarUrl = useMemo(() => buildCalendarUrl(meta), [meta]);

  return (
    <section className="hero">
      <div className="container hero__grid">
        <div className="hero__content">
          <div className="hero__title-row">
            <h1 className={`hero__title hero-stagger${introDone ? ' is-lit' : ''}`}>{meta.name}</h1>
            {/* At the right end of the name's line on small screens, across from the clock on large ones */}
            {living && (
              <button type="button" className="replay-intro" onClick={onReplayIntro} aria-label="Replay the intro" title="Replay the intro">
                <RotateCcw size={18} strokeWidth={2.4} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="hero__serif-sub hero-stagger">
            {meta.tagline} ({meta.motto})
          </p>
          <p className="hero__desc hero-stagger">
            Organized by the <strong>{meta.organizer}</strong> of{' '}
            <strong>{meta.institution}</strong>. All{' '}
            {departments.length} engineering departments organize their
            respective departmental fests under one Silver Jubilee
            national symposium.
          </p>

          <div className="hero__cta-group hero-stagger">
            <a href="#departments" className="btn btn--neon btn--lg">
              <span>Explore {departments.length} departments</span>
              <ArrowRight size={17} />
            </a>
            <a href="#schedule" className="btn btn--outline btn--lg">
              <Calendar size={17} />
              <span>View {scheduleDays.length}-day schedule</span>
            </a>
          </div>

          {/* Inauguration Countdown & Remember Dates */}
          <div
            className="countdown-panel hero-stagger"
            aria-label="Countdown to Inauguration Ceremony"
          >
            <div className="countdown-header">
              <span>
                Inauguration Ceremony — {meta.inaugurationLabel}
              </span>
              <span className="countdown-dates-pill">{meta.dates}</span>
            </div>

            <CountdownBar targetIso={meta.targetIso} />

            <div className="remember-actions">
              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline btn--sm"
              >
                <CalendarPlus size={15} />
                <span>Save in Google Calendar</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* The sparrow itself is part of the picture; this lies over it */}
      {living && birdSpot && (
        <button
          type="button"
          className="tap-bird"
          style={{ left: birdSpot.x, top: birdSpot.y, width: Math.max(60, birdSpot.size * 1.5) }}
          onClick={onGreetBird}
          aria-label="Say hello to the sparrow"
        />
      )}
    </section>
  );
}
