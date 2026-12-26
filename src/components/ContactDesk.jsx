import { useState } from 'react';
import { Mail } from 'lucide-react';

/* The first tap shows the email inside the button, the next one opens a new mail to it */
export default function ContactDesk({ label, email, subject = '' }) {
  const [shown, setShown] = useState(false);
  // Phones have a mail app; on a computer Gmail opens in the browser
  const phone = window.matchMedia('(pointer: coarse)').matches;
  const about = encodeURIComponent(subject);
  const href = phone
    ? `mailto:${email}${about && `?subject=${about}`}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}${about && `&su=${about}`}`;

  return (
    <a
      href={href}
      target={phone ? undefined : '_blank'}
      rel="noopener noreferrer"
      className="btn btn--neon contact-desk"
      onClick={(e) => {
        if (shown) return;
        e.preventDefault();
        setShown(true);
      }}
    >
      <Mail size={16} />
      <span aria-live="polite">
        {label} {shown && <span className="contact-desk__mail">({email})</span>}
      </span>
    </a>
  );
}
