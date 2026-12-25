import { useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Power,
  PowerOff,
  Trash2,
  Upload,
} from 'lucide-react';
import Field from './Field';
import { readCompressedImage } from './readCompressedImage';

export default function KillSwitchPanel({ content, updateContent }) {
  const control = content.siteControl || { killSwitch: false, title: '', message: '', images: [] };
  const images = control.images || [];
  const [uploading, setUploading] = useState(false);
  const isOff = Boolean(control.killSwitch);

  const setControl = (patch) =>
    updateContent('siteControl', (prev = {}) => ({ ...prev, ...patch }));
  const setImages = (updater) =>
    updateContent('siteControl', (prev = {}) => ({ ...prev, images: updater(prev.images || []) }));

  function toggle() {
    if (!isOff) {
      if (!window.confirm('Turn the kill switch ON? Visitors will see a blank screen instead of the website.')) return;
      setControl({ killSwitch: true });
    } else {
      setControl({ killSwitch: false });
    }
  }

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file, idx) => ({
          id: `kill-${Date.now()}-${idx}`,
          src: await readCompressedImage(file),
          caption: '',
        }))
      );
      setImages((prev) => [...prev, ...uploaded.filter((img) => img.src)]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const addImageUrl = () =>
    setImages((prev) => [...prev, { id: `kill-${Date.now()}`, src: '', caption: '' }]);
  const updateImage = (index, patch) =>
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, ...patch } : img)));
  const removeImage = (index) => {
    if (!window.confirm('Remove this image from the kill switch screen?')) return;
    setImages((prev) => prev.filter((_, i) => i !== index));
  };
  const moveImage = (index, dir) =>
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <div className="admin-panel">
      <div className={`admin-kill ${isOff ? 'is-off' : 'is-live'}`}>
        <div className="admin-kill__status">
          <span className="admin-kill__dot" aria-hidden="true" />
          <div>
            <h2 className="admin-kill__title">
              {isOff ? 'Website is off' : 'Website is live'}
            </h2>
            <p className="admin-kill__desc">
              {isOff
                ? 'Visitors see the blank screen below instead of the website. Sys Admin stays available.'
                : 'Visitors see the full Pragnotsav 2K27 website.'}
            </p>
          </div>
        </div>
        <div className="admin-kill__actions">
          <button
            type="button"
            className={`btn btn--sm ${isOff ? 'btn--neon' : 'btn--crimson'}`}
            onClick={toggle}
            aria-pressed={isOff}
          >
            {isOff ? <Power size={15} /> : <PowerOff size={15} />}
            <span>{isOff ? 'Turn website back on' : 'Turn website off'}</span>
          </button>
          <a className="btn btn--outline btn--sm" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} />
            <span>Open website</span>
          </a>
        </div>
      </div>

      <p className="admin-note">
        Saved to Supabase automatically. Visitors get the change when they open or reload the
        site, or come back to its tab.
      </p>

      <h2 className="admin-section-title admin-section-title--spaced">Blank screen content (optional)</h2>
      <p className="admin-note">
        Leave everything empty for a fully blank screen, or add a title, message and images to
        show while the website is off.
      </p>
      <div className="admin-grid admin-grid--2">
        <Field label="Title" value={control.title} onChange={(v) => setControl({ title: v })} />
        <Field label="Message" value={control.message} onChange={(v) => setControl({ message: v })} multiline rows={3} />
      </div>

      <div className="admin-events-head admin-section-title--spaced">
        <h2 className="admin-section-title">Images ({images.length})</h2>
        <div className="admin-photo-actions">
          <label className="btn btn--neon btn--sm admin-upload-btn">
            <Upload size={14} />
            <span>{uploading ? 'Processing…' : 'Upload image(s)'}</span>
            <input type="file" accept="image/*" multiple hidden onChange={handleFilesSelected} />
          </label>
          <button type="button" className="btn btn--outline btn--sm" onClick={addImageUrl}>
            <Plus size={14} />
            <span>Add image URL</span>
          </button>
        </div>
      </div>

      {images.length === 0 ? (
        <p className="admin-empty">No images yet. Upload a poster or notice, or add an image URL.</p>
      ) : (
        <div className="admin-list admin-list--two">
          {images.map((img, index) => (
            <div key={img.id || index} className="admin-card">
              <div className="admin-card__head">
                <strong>Image {index + 1}</strong>
                <div className="admin-kill__order">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Move image ${index + 1} earlier`}
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Move image ${index + 1} later`}
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="admin-photo-preview admin-photo-preview--contain">
                {img.src ? (
                  <img src={img.src} alt={img.caption || `Kill switch image ${index + 1}`} />
                ) : (
                  <span className="admin-photo-placeholder">
                    <ImageIcon size={18} />
                    <span>Enter an image URL or upload a file</span>
                  </span>
                )}
              </div>
              {!String(img.src || '').startsWith('data:') && (
                <Field label="Image URL" value={img.src} onChange={(v) => updateImage(index, { src: v })} />
              )}
              <Field label="Caption (optional)" value={img.caption} onChange={(v) => updateImage(index, { caption: v })} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
