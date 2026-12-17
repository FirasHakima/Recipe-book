import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import LikeButton from '../components/ui/LikeButton'
import ServingsStepper from '../components/recipes/ServingsStepper'
import CommentSection from '../components/recipes/CommentSection'
import { categoryIcons } from '../data/categories'
import { deleteRecipe, getRecipe } from '../services/recipeService'
import { sendMessage } from '../services/messageService'
import { getUsers } from '../services/userService'
import { formatIngredient, scaleQuantity } from '../utils/ingredients'
import { useAuth } from '../context/AuthContext'
import { useShopping } from '../context/ShoppingContext'
import { useToast } from '../context/ToastContext'
import useFetch from '../hooks/useFetch'
import useLikes from '../hooks/useLikes'
import useDocumentTitle from '../hooks/useDocumentTitle'

// Composition: Section wraps any children.
function Section({ title, children }) {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </Card>
  )
}

function RecipeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { showToast } = useToast()
  const { addItems } = useShopping()
  const likes = useLikes()

  const fetchRecipe = useCallback((signal) => getRecipe(id, signal), [id])
  const { data: recipe, isLoading, error } = useFetch(fetchRecipe)
  const { data: users } = useFetch(getUsers)
  useDocumentTitle(recipe?.title)

  const [chosenServings, setChosenServings] = useState(null) // null = the recipe's own servings
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [friendId, setFriendId] = useState('')

  if (isLoading) return <p className="mx-auto max-w-5xl p-8 text-muted">Loading recipe...</p>
  if (error || !recipe) {
    return (
      <div className="mx-auto max-w-5xl p-8 text-center">
        <h1 className="text-2xl font-bold">Recipe not found</h1>
        <Link to="/recipes" className="mt-4 inline-block font-semibold text-primary hover:underline">Back to recipes</Link>
      </div>
    )
  }

  const servings = chosenServings ?? recipe.servings
  const scaled = recipe.ingredients.map((ingredient) => ({
    ingredient,
    quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
  }))
  const isOwner = user?.id === recipe.authorId
  const friends = (users ?? []).filter((u) => u.id !== user?.id)

  const requireSignIn = () => {
    navigate('/signin', { state: { from: location.pathname } })
  }

  const handleAddToShopping = async () => {
    if (!user) return requireSignIn()
    try {
      await addItems(
        scaled.map(({ ingredient, quantity }) => ({ label: formatIngredient(ingredient, quantity), recipeTitle: recipe.title })),
      )
      showToast(`Ingredients for ${servings} added to your shopping list`)
    } catch {
      showToast('Could not update the shopping list', 'danger')
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showToast('Link copied')
    } catch {
      showToast('Could not copy the link', 'danger')
    }
  }

  const handleSendToFriend = async () => {
    if (!user) return requireSignIn()
    if (!friendId) return undefined
    try {
      await sendMessage({
        fromId: user.id,
        toId: friendId,
        text: 'I thought you would like this recipe:',
        recipeId: recipe.id,
        recipeTitle: recipe.title,
      })
      setFriendId('')
      showToast('Recipe sent')
    } catch {
      showToast('Could not send the recipe', 'danger')
    }
    return undefined
  }

  const handleDelete = async () => {
    try {
      await deleteRecipe(recipe.id)
      showToast('Recipe deleted')
      navigate('/recipes')
    } catch {
      showToast('Could not delete the recipe', 'danger')
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <nav className="mb-4 text-sm" aria-label="Breadcrumb">
        <Link to="/recipes" className="text-primary hover:underline">Recipes</Link>
        <span className="mx-2 text-muted">/</span>
        <span className="text-muted">{recipe.title}</span>
      </nav>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex gap-2">
            <Badge>{categoryIcons[recipe.category]} {recipe.category}</Badge>
            <Badge variant="neutral">{recipe.time} min</Badge>
          </div>
          <h1 className="mt-2 text-3xl font-bold">{recipe.title}</h1>
          <Link to={`/users/${recipe.authorId}`} className="mt-2 flex w-fit items-center gap-2 text-sm font-semibold hover:text-primary">
            <Avatar name={recipe.authorName} size="sm" /> by {recipe.authorName}
          </Link>
          <p className="mt-2 text-muted">{recipe.description}</p>
        </div>
        <LikeButton active={likes.isLiked(recipe.id)} count={likes.countFor(recipe.id)} onToggle={() => likes.toggle(recipe.id)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Section title="Ingredients">
            <ServingsStepper value={servings} onChange={setChosenServings} />
            <ul className="flex flex-col gap-2">
              {scaled.map(({ ingredient, quantity }, index) => (
                <li key={index} className="border-b border-border pb-2 last:border-0">{formatIngredient(ingredient, quantity)}</li>
              ))}
            </ul>
            <Button variant="secondary" onClick={handleAddToShopping}>Add to shopping list</Button>
          </Section>

          <Section title="Share">
            <Button variant="secondary" onClick={handleCopyLink}>Copy link</Button>
            {user && (
              <div className="flex flex-col gap-2">
                <label htmlFor="friend" className="text-sm font-semibold">Send to a cook</label>
                <div className="flex gap-2">
                  <select id="friend" value={friendId} onChange={(e) => setFriendId(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-2">
                    <option value="">Choose...</option>
                    {friends.map((u) => <option key={u.id} value={u.id}>{u.displayName}</option>)}
                  </select>
                  <Button disabled={!friendId} onClick={handleSendToFriend}>Send</Button>
                </div>
              </div>
            )}
          </Section>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Section title="Steps">
            <ol className="flex list-decimal flex-col gap-3 pl-5">
              {recipe.steps.map((step, index) => <li key={index} className="pl-1">{step}</li>)}
            </ol>
          </Section>

          <Section title="Comments">
            <CommentSection recipeId={recipe.id} />
          </Section>

          {isOwner && (
            <div className="flex justify-end">
              {confirmDelete ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-danger">Delete this recipe for good?</span>
                  <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(false)}>Keep it</Button>
                  <Button size="sm" variant="danger" onClick={handleDelete}>Delete</Button>
                </div>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(true)}>Delete recipe</Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RecipeDetailsPage
