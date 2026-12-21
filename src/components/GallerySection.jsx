import { useContent } from '../content/ContentContext';
import PhotoGallery from './PhotoGallery';

export default function GallerySection() {
  const { content } = useContent();
  const photos = content.festGallery || [];

  return (
    <section id="gallery" className="section section--surface">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Photo gallery</span>
            <h2 className="section-header__title">Moments from Pragnotsav</h2>
            <p className="section-header__sub">
              Highlights from the ceremonies, competitions and campus across all
              two days. Each department page has its own gallery too.
            </p>
          </div>
        </div>

        <PhotoGallery photos={photos} label="Pragnotsav 2K27" />
      </div>
    </section>
  );
}
