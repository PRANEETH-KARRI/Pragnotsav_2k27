import { useCallback, useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';

/*
 * Photo grid with a lightbox.
 * With no photos yet, it shows `placeholderCount` empty slots so the
 * layout is ready and the page does not look broken.
 */
export default function PhotoGallery({ photos = [], placeholderCount = 6, label = 'Gallery' }) {
  const [openIndex, setOpenIndex] = useState(null);
  const hasPhotos = photos.length > 0;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (dir) => setOpenIndex((i) => (i === null ? i : (i + dir + photos.length) % photos.length)),
    [photos.length]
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
      <div className="gallery-grid" aria-label={`${label}: photos coming soon`}>
        {Array.from({ length: placeholderCount }).map((_, i) => (
          <div key={i} className="gallery-slot gallery-slot--empty" aria-hidden="true">
            <Camera size={22} />
            <span>Photo coming soon</span>
          </div>
        ))}
      </div>
    );
  }

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <>
      <div className="gallery-grid">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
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
                {openIndex + 1} / {photos.length}
              </span>
            </figcaption>
          </figure>
          <button type="button" className="lightbox__btn lightbox__btn--close" onClick={close} aria-label="Close photo">
            <X size={20} />
          </button>
          {photos.length > 1 && (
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
