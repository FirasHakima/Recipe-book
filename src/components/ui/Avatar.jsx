const colors = ['#2F6F4E', '#B45309', '#1D4ED8', '#9D174D', '#6D28D9', '#0F766E']

// Letter avatar: the color is derived from the name, so the same person always looks the same.
function Avatar({ name = '?', size = 'md' }) {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const sizes = { sm: 'h-7 w-7 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-20 w-20 text-3xl' }
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: colors[hash % colors.length] }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${sizes[size]}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}

export default Avatar
