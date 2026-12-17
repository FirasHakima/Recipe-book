import { Link, NavLink } from 'react-router-dom'
import { useShopping } from '../../context/ShoppingContext'

function Navbar() {
  const { items } = useShopping()
  const remaining = items.filter((i) => !i.done).length
  const linkClass = ({ isActive }) =>
    `text-sm font-semibold ${isActive ? 'text-primary underline underline-offset-4' : 'text-foreground hover:text-primary'}`

  return (
    <header className="border-b border-border bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link to="/recipes" className="font-display text-xl font-bold text-primary">Recipe Book</Link>
        <div className="flex flex-wrap items-center gap-5">
          <NavLink to="/recipes" end className={linkClass}>Recipes</NavLink>
          <NavLink to="/recipes/new" className={linkClass}>Add a recipe</NavLink>
          <NavLink to="/shopping" className={linkClass}>
            Shopping list
            {remaining > 0 && (
              <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-foreground">{remaining}</span>
            )}
          </NavLink>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
