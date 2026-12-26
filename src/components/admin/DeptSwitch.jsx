/* The row of departments to choose from */
export default function DeptSwitch({ departments, selectedId, onSelect }) {
  return (
    <div className="admin-dept-switch" role="tablist" aria-label="Choose department">
      {departments.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === selectedId}
          className={`pill-btn ${item.id === selectedId ? 'is-active' : ''}`}
          onClick={() => onSelect(item.id)}
        >
          {item.deptCode}
        </button>
      ))}
    </div>
  );
}
