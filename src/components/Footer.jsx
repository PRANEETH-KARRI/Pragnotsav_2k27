import { Calendar, Mail, MapPin } from 'lucide-react';
import { useContent } from '../content/ContentContext';

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Footer() {
  const { content } = useContent();
  const { meta, socials, departments } = content;
  return (
    <footer id="council" className="council-section">
      <div className="container">
        <div className="council-grid">
          <div className="council-copy">
            <span className="section-pill">Central organizing body</span>
            <h2 className="council-title">
              Organized by {meta.organizer}
            </h2>
            <p className="council-desc">
              Pragnotsav 2K27 is organized by the Student Council of{' '}
              <strong>{meta.institution}</strong>, uniting all{' '}
              {departments.length} engineering departments to deliver their
              respective departmental fests under one Silver Jubilee
              celebration.
            </p>

            <div className="council-facts">
              <div className="council-fact">
                <MapPin size={17} />
                <span>
                  {meta.institution}, {meta.location}
                </span>
              </div>
              <div className="council-fact">
                <Calendar size={17} />
                <span>
                  {meta.dates} ({meta.edition})
                </span>
              </div>
              <div className="council-fact">
                <Mail size={17} />
                <a href={`mailto:${meta.email}`}>{meta.email}</a>
              </div>
            </div>
          </div>

          <div className="council-social-panel">
            <strong className="council-social-heading">Connect With Us</strong>
            <p className="council-social-sub">
              Follow our official channels for schedule announcements, competition updates, and campus highlights.
            </p>
            <div className="social-links" aria-label="Official Social Links">
              <a
                href={socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn social-btn--ig"
                aria-label="Follow Pragnotsav on Instagram"
              >
                <InstagramIcon />
                <span>Instagram</span>
              </a>
              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn social-btn--li"
                aria-label="Connect with ANITS on LinkedIn"
              >
                <LinkedInIcon />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; 2027 {meta.institution}. All rights reserved.
          </span>
          <a className="footer-admin-link" href="#/admin">
            Admin login
          </a>
        </div>
      </div>
    </footer>
  );
}
