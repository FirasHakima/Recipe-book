import { Link, NavLink, useNavigate } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useShopping } from '../../context/ShoppingContext'

function Navbar() {
  const { user, logout } = useAuth()
  const { items } = useShopping()
  const navigate = useNavigate()
  const remaining = items.filter((i) => !i.done).length
  const linkClass = ({ isActive }) =>
    `text-sm font-semibold ${isActive ? 'text-primary underline underline-offset-4' : 'text-foreground hover:text-primary'}`

  const handleLogout = () => {
    logout()
    navigate('/recipes')
  }

  return (
    <header className="border-b border-border bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link to="/recipes" className="font-display text-xl font-bold text-primary">Recipe Book</Link>

        <div className="flex flex-wrap items-center gap-5">
          <NavLink to="/recipes" end className={linkClass}>Discover</NavLink>
          {user && (
            <>
              <NavLink to="/recipes/new" className={linkClass}>Share a recipe</NavLink>
              <NavLink to="/messages" className={linkClass}>Messages</NavLink>
              <NavLink to="/shopping" className={linkClass}>
                Shopping list
                {remaining > 0 && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs">{remaining}</span>}
              </NavLink>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <Link to={`/users/${user.id}`} className="flex items-center gap-2" aria-label="My profile">
                <Avatar name={user.displayName} size="sm" />
                <span className="hidden text-sm font-semibold sm:inline">{user.displayName}</span>
              </Link>
              <Button size="sm" variant="secondary" onClick={handleLogout}>Log out</Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => navigate('/signin')}>Sign in</Button>
              <Button size="sm" onClick={() => navigate('/signup')}>Sign up</Button>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
