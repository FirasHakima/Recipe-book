function Select({ label, name, options, placeholder, error, ...rest }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold">{label}</label>
      <select
        id={name}
        name={name}
        className={`w-full rounded-lg border bg-white px-3 py-2 focus:outline-none focus:ring-2 ${error ? 'border-danger focus:ring-danger/30' : 'border-border focus:border-primary focus:ring-primary/30'}`}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Select
