import { Calendar, CircleHelp, Mail, MapPin } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { COUNCIL_COORDINATOR, COUNCIL_TEAM } from '../data/collegePeople';
import PersonCard from './PersonCard';
import { InstagramIcon, LinkedInIcon } from './SocialIcons';

export default function Footer({ home, onOpenFaq }) {
  const { content } = useContent();
  const { meta, socials, departments } = content;
  const intro = (
    <>
      <span className="section-pill">Central organizing body</span>
      <h2 className="council-title">
        Organized by {meta.organizer}
      </h2>
      <p className="council-desc">
        Pragnotsav 2K27 is organized by the Student Council of{' '}
        <strong>{meta.institution}</strong>, uniting all{' '}
        {departments.length} engineering departments to deliver their
        respective departmental fests under one celebration.
      </p>
    </>
  );

  return (
    <footer id="council" className="council-section">
      <div className="container">
        {home && (
          <>
            {intro}
            <div className="council-coordinator">
              <PersonCard person={COUNCIL_COORDINATOR} />
            </div>
            <div className="core-team">
              <span className="section-pill">Core team</span>
              <h3 className="core-team__title">Executive Body of the Student Council</h3>
              <ul className="core-team__list">
                {COUNCIL_TEAM.map(({ role, name, photo }) => (
                  <li key={role}>
                    <img src={photo} alt="" width="240" height="240" loading="lazy" decoding="async" />
                    <strong>{name}</strong>
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <div className="council-grid">
          <div className="council-copy">
            {!home && intro}

            <div className="council-facts">
              <div className="council-fact">
                <MapPin size={17} />
                <span>
                  {meta.institution}, {meta.location}
                </span>
              </div>
              <div className="council-fact">
                <Calendar size={17} />
                <span>{meta.dates}</span>
              </div>
            </div>

            <div className="social-links council-links">
              <a href={`mailto:${meta.email}`} className="social-btn">
                <Mail size={18} aria-hidden="true" />
                <span>
                  Pragnotsav <small>({meta.email})</small>
                </span>
              </a>
              <a
                href="#/faq"
                className="social-btn"
                aria-label="FAQ, questions and answers"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenFaq();
                }}
              >
                <CircleHelp size={18} aria-hidden="true" />
                <span>FAQ</span>
              </a>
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

        {home && (
          <div className="footer-contribution">
            <span className="section-pill">Website contributions</span>
            <div className="footer-contribution__people">
              <div>
                <h3>Praneeth Karri</h3>
                <p>Computer Science and Engineering</p>
                <p>Designed and built this website.</p>
              </div>
              <div>
                <h3>Bada Teja</h3>
                <p>Mechanical Engineering</p>
                <p>Drew the mascot of this website.</p>
              </div>
              <div>
                <h3>Penta Balaram Murthy</h3>
                <p>Roll No. A24126511039</p>
                <p>Took and shared 250+ photographs for this website.</p>
              </div>
            </div>
          </div>
        )}

        <div className="footer-bottom">
          <span>
            &copy; 2027 {meta.institution}. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
