import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import FavoriteButton from '../components/ui/FavoriteButton'
import ServingsStepper from '../components/recipes/ServingsStepper'
import { categoryIcons } from '../data/categories'
import { deleteRecipe, getRecipe, updateRecipe } from '../services/recipeService'
import { formatIngredient, scaleQuantity } from '../utils/ingredients'
import { useShopping } from '../context/ShoppingContext'
import { useToast } from '../context/ToastContext'
import useFetch from '../hooks/useFetch'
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
  const { showToast } = useToast()
  const { addItems } = useShopping()

  const fetchRecipe = useCallback((signal) => getRecipe(id, signal), [id])
  const { data: recipe, isLoading, error, refetch } = useFetch(fetchRecipe)
  useDocumentTitle(recipe?.title)

  const [chosenServings, setChosenServings] = useState(null) // null = the recipe's own servings
  const [confirmDelete, setConfirmDelete] = useState(false)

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

  const handleFavorite = async () => {
    try {
      await updateRecipe(recipe.id, { favorite: !recipe.favorite })
      refetch()
    } catch {
      showToast('Could not update the favorite', 'danger')
    }
  }

  const handleAddToShopping = async () => {
    try {
      await addItems(
        scaled.map(({ ingredient, quantity }) => ({
          label: formatIngredient(ingredient, quantity),
          recipeTitle: recipe.title,
        })),
      )
      showToast(`Ingredients for ${servings} added to your shopping list`)
    } catch {
      showToast('Could not update the shopping list', 'danger')
    }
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
          <p className="mt-1 text-muted">{recipe.description}</p>
        </div>
        <FavoriteButton active={recipe.favorite} onToggle={handleFavorite} />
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
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Section title="Steps">
            <ol className="flex list-decimal flex-col gap-3 pl-5">
              {recipe.steps.map((step, index) => <li key={index} className="pl-1">{step}</li>)}
            </ol>
          </Section>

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
        </div>
      </div>
    </div>
  )
}

export default RecipeDetailsPage
