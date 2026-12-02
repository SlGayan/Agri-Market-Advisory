// One component for input, textarea, select and checkbox, with label and error text.
// Usage: <FormInput label="Name" name="name" value={form.name} onChange={onChange} error={errors.name} />
export default function FormInput({ label, name, type = 'text', as = 'input', options, error, hint, className = '', ...rest }) {
  const id = `f-${name}`;
  const common = { id, name, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-err` : undefined, ...rest };

  if (type === 'checkbox') {
    return (
      <label className={`flex items-center gap-2 text-sm ${className}`}>
        <input type="checkbox" className="h-4 w-4 accent-primary" checked={!!rest.value} {...{ ...common, value: undefined }} />
        {label}
      </label>
    );
  }
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="label">{label}</label>}
      {as === 'textarea' ? (
        <textarea rows={4} className={`input ${error ? 'border-red-400' : ''}`} {...common} />
      ) : as === 'select' ? (
        <select className={`input ${error ? 'border-red-400' : ''}`} {...common}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input type={type} className={`input ${error ? 'border-red-400' : ''}`} {...common} />
      )}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
