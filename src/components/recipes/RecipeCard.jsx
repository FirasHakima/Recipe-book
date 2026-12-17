import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import FavoriteButton from '../ui/FavoriteButton'
import { categoryIcons } from '../../data/categories'

// Props down (data), callbacks up (onOpen, onToggleFavorite).
function RecipeCard({ title, category, time, servings, description, favorite, onOpen, onToggleFavorite }) {
  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <Badge>{categoryIcons[category]} {category}</Badge>
        <FavoriteButton active={favorite} onToggle={onToggleFavorite} />
      </div>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{description}</p>
      </div>
      <div className="mt-auto flex items-center justify-between pt-3">
        <span className="text-sm text-muted">{time} min · {servings} servings</span>
        <Button size="sm" onClick={onOpen}>Open</Button>
      </div>
    </Card>
  )
}

export default RecipeCard
