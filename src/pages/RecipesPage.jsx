import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RecipeCard from '../components/recipes/RecipeCard'
import CategoryFilter from '../components/recipes/CategoryFilter'
import SearchBar from '../components/ui/SearchBar'
import Button from '../components/ui/Button'
import { categories } from '../data/categories'
import { getRecipes, updateRecipe } from '../services/recipeService'
import { useToast } from '../context/ToastContext'
import useFetch from '../hooks/useFetch'
import useDebounce from '../hooks/useDebounce'
import useDocumentTitle from '../hooks/useDocumentTitle'

function RecipesPage() {
  useDocumentTitle('Recipes')
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { data, isLoading, error, refetch } = useFetch(getRecipes)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const searchRef = useRef(null)
  const debouncedSearch = useDebounce(search)

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  // Search matches the title OR any ingredient.
  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return (data ?? []).filter((recipe) => {
      const matchCategory = category === 'All' || recipe.category === category
      const matchSearch =
        recipe.title.toLowerCase().includes(query) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(query))
      return matchCategory && matchSearch && (!favoritesOnly || recipe.favorite)
    })
  }, [data, debouncedSearch, category, favoritesOnly])

  const handleToggleFavorite = async (recipe) => {
    try {
      await updateRecipe(recipe.id, { favorite: !recipe.favorite })
      refetch()
    } catch {
      showToast('Could not update the favorite', 'danger')
    }
  }

  const resetFilters = () => {
    setSearch('')
    setCategory('All')
    setFavoritesOnly(false)
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">What are we cooking?</h1>
          <p className="mt-1 text-sm text-muted">Search by name or by an ingredient you already have.</p>
        </div>
        <Button onClick={() => navigate('/recipes/new')}>Add a recipe</Button>
      </div>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <SearchBar ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <CategoryFilter categories={categories} selected={category} onChange={setCategory} />
        <Button size="sm" variant={favoritesOnly ? 'primary' : 'secondary'} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly((v) => !v)}>
          Favorites only
        </Button>
      </div>

      {isLoading && <p className="text-muted">Loading recipes...</p>}
      {error && (
        <div className="rounded-xl border border-danger bg-danger-soft p-4 text-danger">
          <p>{error}</p>
          <Button size="sm" className="mt-3" onClick={refetch}>Try again</Button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <p className="mb-4 text-sm text-muted" aria-live="polite">{filtered.length} recipes</p>
          {filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  title={recipe.title}
                  category={recipe.category}
                  time={recipe.time}
                  servings={recipe.servings}
                  description={recipe.description}
                  favorite={recipe.favorite}
                  onOpen={() => navigate(`/recipes/${recipe.id}`)}
                  onToggleFavorite={() => handleToggleFavorite(recipe)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
              <p className="mb-3 text-muted">No recipe matches. Try another ingredient.</p>
              <Button size="sm" variant="secondary" onClick={resetFilters}>Clear filters</Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default RecipesPage
