import { Plus } from 'lucide-react';

/* Adds an entry to the list under it, then goes to the first field of the new entry */
export default function AddButton({ label, onAdd }) {
  const handleClick = (event) => {
    let list = event.currentTarget.closest('.admin-events-head, .admin-grid');
    onAdd();
    window.setTimeout(() => {
      do list = list?.nextElementSibling;
      while (list && !list.matches('.admin-list'));
      list?.lastElementChild?.querySelector('input, textarea')?.focus();
    });
  };

  return (
    <button type="button" className="btn btn--outline btn--sm" onClick={handleClick}>
      <Plus size={14} />
      <span>{label}</span>
    </button>
  );
}
