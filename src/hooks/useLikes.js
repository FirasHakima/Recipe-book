import { useCallback, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { addLike, getLikes, removeLike } from '../services/socialService'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import useFetch from './useFetch'

// Custom hook 3: everything about likes (count, "did I like it", toggle). Visitors are sent to sign in.
function useLikes() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const { data, refetch } = useFetch(getLikes)
  const likes = useMemo(() => data ?? [], [data])

  const countFor = useCallback((recipeId) => likes.filter((l) => l.recipeId === recipeId).length, [likes])
  const isLiked = useCallback(
    (recipeId) => Boolean(user) && likes.some((l) => l.recipeId === recipeId && l.userId === user.id),
    [likes, user],
  )

  const toggle = useCallback(
    async (recipeId) => {
      if (!user) {
        navigate('/signin', { state: { from: location.pathname } })
        return
      }
      try {
        const existing = likes.find((l) => l.recipeId === recipeId && l.userId === user.id)
        await (existing ? removeLike(existing.id) : addLike(recipeId, user.id))
        refetch()
      } catch {
        showToast('Could not update your like', 'danger')
      }
    },
    [user, likes, navigate, location.pathname, refetch, showToast],
  )

  return { countFor, isLiked, toggle }
}

export default useLikes
