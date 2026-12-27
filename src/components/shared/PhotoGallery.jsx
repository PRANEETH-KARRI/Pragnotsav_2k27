import { useCallback, useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';

/*
 * Photo grid with a lightbox.
 * With no photos yet, it shows one quiet line instead of a grid of empty tiles.
 */
export default function PhotoGallery({ photos = [], label = 'Gallery' }) {
  const validPhotos = photos.filter((p) => p && typeof p.src === 'string' && p.src.trim());
  const [openIndex, setOpenIndex] = useState(null);
  const hasPhotos = validPhotos.length > 0;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (dir) => setOpenIndex((i) => (i === null ? i : (i + dir + validPhotos.length) % validPhotos.length)),
    [validPhotos.length]
  );

  useEffect(() => {
    if (openIndex === null) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openIndex, close, step]);

  if (!hasPhotos) {
    return (
      <div className="gallery-empty" role="note" aria-label={`${label}: photos coming soon`}>
        <Camera size={18} aria-hidden="true" />
        <p>Photos from {label} will be added here soon.</p>
      </div>
    );
  }

  const current = openIndex === null ? null : validPhotos[openIndex];

  return (
    <>
      <div className="gallery-grid">
        {validPhotos.map((photo, i) => (
          <button
            key={photo.id || `${photo.src}-${i}`}
            type="button"
            className="gallery-slot"
            onClick={() => setOpenIndex(i)}
            aria-label={`Open photo: ${photo.caption || `${label} ${i + 1}`}`}
          >
            <img src={photo.src} alt={photo.caption || ''} loading="lazy" decoding="async" />
            {photo.caption && <span className="gallery-slot__caption">{photo.caption}</span>}
          </button>
        ))}
      </div>

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.caption || label}
          onClick={close}
          data-lenis-prevent
        >
          <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={current.caption || ''} />
            <figcaption>
              {current.caption}
              <span>
                {openIndex + 1} / {validPhotos.length}
              </span>
            </figcaption>
          </figure>
          <button type="button" className="lightbox__btn lightbox__btn--close" onClick={close} aria-label="Close photo">
            <X size={20} />
          </button>
          {validPhotos.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox__btn lightbox__btn--prev"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="lightbox__btn lightbox__btn--next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
