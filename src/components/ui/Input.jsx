// Works with react-hook-form's register() (name, onChange, onBlur, ref arrive through ...rest).
function Input({ label, name, error, icon, ...rest }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold">{label}</label>
      <div className="relative">
        {icon && <span className="absolute left-3 top-3 text-muted">{icon}</span>}
        <input
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border bg-white py-2 focus:outline-none focus:ring-2 ${icon ? 'pl-10 pr-3' : 'px-3'} ${error ? 'border-danger focus:ring-danger/30' : 'border-border focus:border-primary focus:ring-primary/30'}`}
          {...rest}
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

export default Input
