/*
 * Shown to visitors instead of the website while the Sys Admin kill switch is
 * on. With no title, message or images it is a plain blank screen.
 */
export default function KillScreen({ control }) {
  const images = (control?.images || []).filter((img) => img?.src);
  const title = String(control?.title || '').trim();
  const message = String(control?.message || '').trim();
  const hasContent = Boolean(title || message || images.length);

  return (
    <main
      className={`kill-screen${hasContent ? '' : ' kill-screen--blank'}`}
      data-lenis-prevent
      aria-label={title || 'Website unavailable'}
    >
      {hasContent && (
        <div className="kill-screen__inner">
          {title && <h1 className="kill-screen__title">{title}</h1>}
          {message && <p className="kill-screen__message">{message}</p>}
          {images.length > 0 && (
            <div
              className={`kill-screen__images kill-screen__images--${Math.min(images.length, 3)}`}
            >
              {images.map((img, index) => (
                <figure key={img.id || index} className="kill-screen__figure">
                  <img src={img.src} alt={img.caption || ''} loading="eager" />
                  {img.caption && <figcaption>{img.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
