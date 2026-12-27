export default function Field({ label, value, onChange, onBlur, multiline = false, rows = 3, hint, type = 'text', max, maxLength, placeholder }) {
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
          maxLength={maxLength}
          placeholder={placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
      )}
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  );
}
