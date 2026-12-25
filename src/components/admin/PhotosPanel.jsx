import { useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import Field from './Field';
import { readCompressedImage } from './readCompressedImage';

export default function PhotosPanel({ content, updateContent }) {
  const [targetKey, setTargetKey] = useState('fest');
  const [uploading, setUploading] = useState(false);

  const departments = content.departments || [];
  const festGallery = content.festGallery || [];
  const deptGalleries = content.deptGalleries || {};

  const activePhotos =
    targetKey === 'fest' ? festGallery : deptGalleries[targetKey] || [];

  const activeLabel =
    targetKey === 'fest'
      ? 'Main Pragnotsav gallery (Gallery page)'
      : `${departments.find((d) => d.id === targetKey)?.festName || targetKey} gallery`;

  function setActivePhotos(updater) {
    if (targetKey === 'fest') {
      updateContent('festGallery', (prev = []) => updater(prev));
      return;
    }
    updateContent('deptGalleries', (prev = {}) => ({
      ...prev,
      [targetKey]: updater(prev[targetKey] || []),
    }));
  }

  function addBlankPhoto() {
    setActivePhotos((prev) => [
      ...prev,
      {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        src: '',
        caption: '',
      },
    ]);
  }

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file, idx) => ({
          id: `photo-${Date.now()}-${idx}`,
          src: await readCompressedImage(file),
          caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        }))
      );
      setActivePhotos((prev) => [...prev, ...uploaded.filter((p) => p.src)]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function updatePhoto(index, patch) {
    setActivePhotos((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removePhoto(index) {
    if (!window.confirm('Remove this photo from gallery?')) return;
    setActivePhotos((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="admin-panel">
      <div className="admin-dept-switch" role="tablist" aria-label="Choose gallery">
        <button
          type="button"
          className={`pill-btn ${targetKey === 'fest' ? 'is-active' : ''}`}
          onClick={() => setTargetKey('fest')}
        >
          Fest gallery ({festGallery.length})
        </button>
        {departments.map((dept) => (
          <button
            key={dept.id}
            type="button"
            className={`pill-btn ${targetKey === dept.id ? 'is-active' : ''}`}
            onClick={() => setTargetKey(dept.id)}
          >
            {dept.deptCode} ({(deptGalleries[dept.id] || []).length})
          </button>
        ))}
      </div>

      <div className="admin-events-head">
        <h2 className="admin-section-title">
          {activeLabel} ({activePhotos.length})
        </h2>
        <div className="admin-photo-actions">
          <label className="btn btn--neon btn--sm admin-upload-btn">
            <Upload size={14} />
            <span>{uploading ? 'Processing…' : 'Upload photo(s)'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFilesSelected}
            />
          </label>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={addBlankPhoto}
          >
            <Plus size={14} />
            <span>Add photo URL</span>
          </button>
        </div>
      </div>

      <p className="admin-note">
        Upload images directly (compressed automatically in-browser) or paste an
        image path / HTTPS URL. Photos appear in the gallery grid and lightbox on
        the selected page. Every visitor loads uploaded photos with the page, so
        keep uploads to a few and give the others as an image path or URL.
      </p>

      {activePhotos.length === 0 ? (
        <p className="admin-empty">
          No photos added to this gallery yet. Upload an image file or click Add
          photo URL above.
        </p>
      ) : (
        <div className="admin-list admin-list--two">
          {activePhotos.map((photo, index) => (
            <div key={photo.id || index} className="admin-card">
              <div className="admin-card__head">
                <strong>Photo {index + 1}</strong>
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => removePhoto(index)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="admin-photo-preview">
                {photo.src ? (
                  <img src={photo.src} alt={photo.caption || `Gallery photo ${index + 1}`} />
                ) : (
                  <span className="admin-photo-placeholder">
                    <ImageIcon size={18} />
                    <span>Enter an image URL or upload a file</span>
                  </span>
                )}
              </div>

              <Field
                label="Caption"
                value={photo.caption}
                onChange={(v) => updatePhoto(index, { caption: v })}
              />
              <Field
                label="Image URL or path"
                value={photo.src}
                onChange={(v) => updatePhoto(index, { src: v })}
                hint="Supports https://..., /gallery/..., or uploaded image data"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
