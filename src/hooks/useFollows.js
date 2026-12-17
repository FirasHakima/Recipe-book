import { useCallback, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { follow, getFollows, unfollow } from '../services/socialService'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import useFetch from './useFetch'

// Custom hook 4: follower / following relations.
function useFollows() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const { data, refetch } = useFetch(getFollows)
  const follows = useMemo(() => data ?? [], [data])

  const followersOf = useCallback((id) => follows.filter((f) => f.followingId === id).length, [follows])
  const followingIdsOf = useCallback((id) => follows.filter((f) => f.followerId === id).map((f) => f.followingId), [follows])
  const isFollowing = useCallback(
    (id) => Boolean(user) && follows.some((f) => f.followerId === user.id && f.followingId === id),
    [follows, user],
  )

  const toggle = useCallback(
    async (targetId) => {
      if (!user) {
        navigate('/signin', { state: { from: location.pathname } })
        return
      }
      try {
        const existing = follows.find((f) => f.followerId === user.id && f.followingId === targetId)
        await (existing ? unfollow(existing.id) : follow(user.id, targetId))
        refetch()
      } catch {
        showToast('Could not update your follow', 'danger')
      }
    },
    [user, follows, navigate, location.pathname, refetch, showToast],
  )

  return { followersOf, followingIdsOf, isFollowing, toggle }
}

export default useFollows
