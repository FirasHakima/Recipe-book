import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RecipeCard from '../components/recipes/RecipeCard'
import CategoryFilter from '../components/recipes/CategoryFilter'
import SearchBar from '../components/ui/SearchBar'
import Button from '../components/ui/Button'
import { categories } from '../data/categories'
import { getRecipes } from '../services/recipeService'
import { useAuth } from '../context/AuthContext'
import useLikes from '../hooks/useLikes'
import useFollows from '../hooks/useFollows'
import useFetch from '../hooks/useFetch'
import useDebounce from '../hooks/useDebounce'
import useDocumentTitle from '../hooks/useDocumentTitle'

function RecipesPage() {
  useDocumentTitle('Recipes')
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data, isLoading, error, refetch } = useFetch(getRecipes)
  const likes = useLikes()
  const follows = useFollows()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [likedOnly, setLikedOnly] = useState(false)
  const [followingOnly, setFollowingOnly] = useState(false)
  const searchRef = useRef(null)
  const debouncedSearch = useDebounce(search)

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  // Search matches the title OR any ingredient.
  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    const followingIds = user ? follows.followingIdsOf(user.id) : []
    return (data ?? []).filter((recipe) => {
      const matchCategory = category === 'All' || recipe.category === category
      const matchSearch =
        recipe.title.toLowerCase().includes(query) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(query))
      return (
        matchCategory &&
        matchSearch &&
        (!likedOnly || likes.isLiked(recipe.id)) &&
        (!followingOnly || followingIds.includes(recipe.authorId))
      )
    })
  }, [data, debouncedSearch, category, likedOnly, followingOnly, user, likes, follows])

  const resetFilters = () => {
    setSearch('')
    setCategory('All')
    setLikedOnly(false)
    setFollowingOnly(false)
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Discover recipes</h1>
          <p className="mt-1 text-sm text-muted">Search by name or by an ingredient you already have.</p>
        </div>
        <Button onClick={() => navigate('/recipes/new')}>Share a recipe</Button>
      </div>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <SearchBar ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <CategoryFilter categories={categories} selected={category} onChange={setCategory} />
        {user && (
          <div className="flex gap-2">
            <Button size="sm" variant={followingOnly ? 'primary' : 'secondary'} aria-pressed={followingOnly} onClick={() => setFollowingOnly((v) => !v)}>
              Following
            </Button>
            <Button size="sm" variant={likedOnly ? 'primary' : 'secondary'} aria-pressed={likedOnly} onClick={() => setLikedOnly((v) => !v)}>
              Liked
            </Button>
          </div>
        )}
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
                  authorId={recipe.authorId}
                  authorName={recipe.authorName}
                  likes={likes.countFor(recipe.id)}
                  liked={likes.isLiked(recipe.id)}
                  onOpen={() => navigate(`/recipes/${recipe.id}`)}
                  onToggleLike={() => likes.toggle(recipe.id)}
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
