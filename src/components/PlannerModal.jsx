import { useEffect, useRef } from 'react';
import { X, Trash2, Clock, MapPin, Bookmark } from 'lucide-react';
import { useContent } from '../content/ContentContext';

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five'];

export default function PlannerModal({
  isOpen,
  onClose,
  savedEvents,
  onRemoveEvent,
  onClearAll,
}) {
  const { content } = useContent();
  const { meta, departments, scheduleDays } = content;
  const dayWord = NUMBER_WORDS[scheduleDays.length] || scheduleDays.length;
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (closeRef.current) closeRef.current.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planner-title"
      onClick={onClose}
      data-lenis-prevent
    >
      <div ref={panelRef} className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="dept-cell__badge">Personal Schedule</span>
            <h3 id="planner-title" className="modal-title">
              My Fest Planner ({savedEvents.length})
            </h3>
            <p className="modal-subtitle">
              Bookmark events across any of the {departments.length} department
              fests to plan your {dayWord} days ({meta.dates}) at ANITS.
            </p>
          </div>

          <button
            ref={closeRef}
            type="button"
            className="btn btn--outline btn--icon"
            aria-label="Close fest planner"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {savedEvents.length === 0 ? (
            <div className="planner-empty">
              <Bookmark size={28} />
              <p>
                No events saved yet. Open any department fest dossier and click
                Save to build your personal itinerary.
              </p>
            </div>
          ) : (
            <div className="modal-events-list">
              {savedEvents.map((ev) => (
                <div
                  key={ev.key}
                  className="modal-event-item"
                  style={{ borderLeft: `3px solid ${ev.accent}` }}
                >
                  <div>
                    <h4>{ev.title}</h4>
                    <div className="modal-event-meta">
                      <span className="event-tag">
                        {ev.deptCode} - {ev.festName}
                      </span>
                      <span>
                        <Clock size={13} /> {ev.slot}
                      </span>
                      <span>
                        <MapPin size={13} /> {ev.venue}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => onRemoveEvent(ev.key)}
                    aria-label={`Remove ${ev.title}`}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="modal-footer">
            {savedEvents.length > 0 && (
              <button
                type="button"
                className="btn btn--crimson btn--sm"
                onClick={onClearAll}
              >
                <Trash2 size={14} />
                <span>Clear Planner</span>
              </button>
            )}
            <button type="button" className="btn btn--neon btn--sm" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
