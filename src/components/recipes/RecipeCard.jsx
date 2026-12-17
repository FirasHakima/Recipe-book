import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import LikeButton from '../ui/LikeButton'
import { categoryIcons } from '../../data/categories'

// Props down (data), callbacks up (onOpen, onToggleLike).
function RecipeCard({ title, category, time, description, authorId, authorName, likes, liked, onOpen, onToggleLike }) {
  return (
    <Card className="flex h-full flex-col gap-3">
      <Link to={`/users/${authorId}`} className="flex items-center gap-2 text-sm font-semibold hover:text-primary">
        <Avatar name={authorName} size="sm" />
        {authorName}
      </Link>
      <div>
        <Badge>{categoryIcons[category]} {category}</Badge>
        <h3 className="mt-2 text-lg font-semibold">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{description}</p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <LikeButton active={liked} count={likes} onToggle={onToggleLike} />
        <span className="text-xs text-muted">{time} min</span>
        <Button size="sm" onClick={onOpen}>Open</Button>
      </div>
    </Card>
  )
}

export default RecipeCard
