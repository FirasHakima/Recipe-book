function Textarea({ label, name, error, hint, rows = 4, ...rest }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold">{label}</label>
      {hint && <p className="text-xs text-muted">{hint}</p>}
      <textarea
        id={name}
        name={name}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border bg-white px-3 py-2 focus:outline-none focus:ring-2 ${error ? 'border-danger focus:ring-danger/30' : 'border-border focus:border-primary focus:ring-primary/30'}`}
        {...rest}
      />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Textarea
