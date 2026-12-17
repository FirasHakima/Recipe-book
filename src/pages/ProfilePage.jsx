import { useCallback, useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import RecipeCard from '../components/recipes/RecipeCard'
import { getRecipesByAuthor } from '../services/recipeService'
import { getUser } from '../services/userService'
import { useAuth } from '../context/AuthContext'
import useFetch from '../hooks/useFetch'
import useFollows from '../hooks/useFollows'
import useLikes from '../hooks/useLikes'
import useDocumentTitle from '../hooks/useDocumentTitle'

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  )
}

function ProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user: me } = useAuth()
  const fetchProfile = useCallback((signal) => getUser(id, signal), [id])
  const fetchRecipes = useCallback((signal) => getRecipesByAuthor(id, signal), [id])
  const { data: profile, isLoading, error } = useFetch(fetchProfile)
  const { data: recipes } = useFetch(fetchRecipes)
  const follows = useFollows()
  const likes = useLikes()
  useDocumentTitle(profile?.displayName)

  const totalLikes = useMemo(() => (recipes ?? []).reduce((sum, r) => sum + likes.countFor(r.id), 0), [recipes, likes])

  if (isLoading) return <p className="mx-auto max-w-5xl p-8 text-muted">Loading profile...</p>
  if (error || !profile) {
    return (
      <div className="mx-auto max-w-5xl p-8 text-center">
        <h1 className="text-2xl font-bold">Cook not found</h1>
        <Link to="/recipes" className="mt-4 inline-block font-semibold text-primary hover:underline">Back to recipes</Link>
      </div>
    )
  }

  const isMe = me?.id === profile.id
  const list = recipes ?? []

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <Card className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar name={profile.displayName} size="lg" />
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl font-bold">{profile.displayName}</h1>
          <p className="text-sm text-muted">@{profile.username}</p>
          <p className="mt-2">{profile.bio || 'This cook has not written a bio yet.'}</p>
          <div className="mt-4 flex justify-center gap-6 sm:justify-start">
            <Stat value={list.length} label="recipes" />
            <Stat value={follows.followersOf(profile.id)} label="followers" />
            <Stat value={follows.followingIdsOf(profile.id).length} label="following" />
            <Stat value={totalLikes} label="likes" />
          </div>
        </div>
        {!isMe && (
          <div className="flex gap-2">
            <Button variant={follows.isFollowing(profile.id) ? 'secondary' : 'primary'} onClick={() => follows.toggle(profile.id)}>
              {follows.isFollowing(profile.id) ? 'Following' : 'Follow'}
            </Button>
            <Button variant="secondary" onClick={() => (me ? navigate(`/messages/${profile.id}`) : navigate('/signin', { state: { from: `/users/${profile.id}` } }))}>
              Message
            </Button>
          </div>
        )}
      </Card>

      <h2 className="mb-4 mt-8 text-xl font-semibold">Recipes by {isMe ? 'you' : profile.displayName}</h2>
      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <p className="mb-3 text-muted">No recipe shared yet.</p>
          {isMe && <Link to="/recipes/new" className="text-sm font-semibold text-primary hover:underline">Share your first recipe</Link>}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              {...recipe}
              likes={likes.countFor(recipe.id)}
              liked={likes.isLiked(recipe.id)}
              onOpen={() => navigate(`/recipes/${recipe.id}`)}
              onToggleLike={() => likes.toggle(recipe.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ProfilePage
