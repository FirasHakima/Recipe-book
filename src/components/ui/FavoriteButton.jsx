import { FaHeart, FaRegHeart } from 'react-icons/fa'

// Child -> parent: the parent decides what "toggle" does (here: PATCH the recipe).
function FavoriteButton({ active, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      {active ? <FaHeart /> : <FaRegHeart />}
    </button>
  )
}

export default FavoriteButton
