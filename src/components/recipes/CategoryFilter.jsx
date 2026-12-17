import Button from '../ui/Button'

function CategoryFilter({ categories, selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {categories.map((item) => (
        <Button key={item} size="sm" variant={item === selected ? 'primary' : 'secondary'} aria-pressed={item === selected} onClick={() => onChange(item)}>
          {item}
        </Button>
      ))}
    </div>
  )
}

export default CategoryFilter
