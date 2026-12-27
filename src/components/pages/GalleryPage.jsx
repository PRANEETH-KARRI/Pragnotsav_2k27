import { useContent } from '../../content/ContentContext';
import PhotoGallery from '../shared/PhotoGallery';

export default function GalleryPage() {
  const { content } = useContent();
  const photos = content.festGallery || [];

  return (
    <main id="main-content" className="branch-page section" tabIndex={-1}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Photo gallery</span>
            <h1 className="section-header__title">Moments from Pragnotsav</h1>
            <p className="section-header__sub">
              Highlights from the ceremonies, competitions and campus across
              both days. Each department page has its own gallery too.
            </p>
          </div>
        </div>

        <PhotoGallery photos={photos} label="Pragnotsav 2K27" />
      </div>
    </main>
  );
}
