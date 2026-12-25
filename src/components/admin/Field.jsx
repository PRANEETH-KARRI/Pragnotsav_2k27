export default function Field({ label, value, onChange, multiline = false, rows = 3, hint, type = 'text', max }) {
  return (
    <label className="admin-field">
      <span className="admin-field__label">{label}</span>
      {multiline ? (
        <textarea
          rows={rows}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type={type}
          max={max}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  );
}
