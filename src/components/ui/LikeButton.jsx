import { FaHeart, FaRegHeart } from 'react-icons/fa'

// Child -> parent: onToggle. The parent owns the data (active, count).
function LikeButton({ active, count, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? 'Unlike' : 'Like'}
      className="flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      {active ? <FaHeart /> : <FaRegHeart />}
      <span>{count}</span>
    </button>
  )
}

export default LikeButton
