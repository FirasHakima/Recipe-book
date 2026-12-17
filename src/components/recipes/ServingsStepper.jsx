import Button from '../ui/Button'

// Controlled component: value comes from the parent, changes go back through onChange.
function ServingsStepper({ value, onChange, min = 1, max = 24 }) {
  return (
    <div className="flex items-center gap-3" role="group" aria-label="Servings">
      <Button size="sm" variant="secondary" aria-label="Fewer servings" disabled={value <= min} onClick={() => onChange(value - 1)}>−</Button>
      <span className="min-w-20 text-center font-semibold">{value} {value === 1 ? 'serving' : 'servings'}</span>
      <Button size="sm" variant="secondary" aria-label="More servings" disabled={value >= max} onClick={() => onChange(value + 1)}>+</Button>
    </div>
  )
}

export default ServingsStepper
