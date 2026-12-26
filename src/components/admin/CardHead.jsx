import { Trash2 } from 'lucide-react';

/* The top of an entry, with the button to remove it. name: empty while the website does not show the entry yet */
export default function CardHead({ title, name, onRemove }) {
  const hidden = name !== undefined && !name.trim();
  return (
    <div className="admin-card__head">
      <strong>
        {title}
        {name && !hidden && <span className="admin-card__name">{name}</span>}
        {hidden && <span className="admin-card__waiting">Not on the website until it is filled in</span>}
      </strong>
      <button
        type="button"
        className="admin-icon-btn"
        aria-label={`Remove ${name || title}`}
        onClick={() => {
          if (hidden || window.confirm(`Remove "${name || title}"?`)) onRemove();
        }}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
