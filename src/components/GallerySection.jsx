import { Images } from 'lucide-react';
import { FEST_GALLERY } from '../data/galleryData';
import PhotoGallery from './PhotoGallery';

export default function GallerySection() {
  return (
    <section id="gallery" className="section section--surface">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">
              <Images size={14} />
              Photo Gallery
            </span>
            <h2 className="section-header__title">Moments from Pragnotsav</h2>
            <p className="section-header__sub">
              Highlights from the ceremonies, competitions and campus across all
              three days. Each department page has its own gallery too.
            </p>
          </div>
        </div>

        <PhotoGallery photos={FEST_GALLERY} placeholderCount={8} label="Pragnotsav gallery" />
      </div>
    </section>
  );
}
