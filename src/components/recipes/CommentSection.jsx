import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import { addComment, getComments, removeComment } from '../../services/socialService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import useFetch from '../../hooks/useFetch'

// Live comments: polls the API every 5 s so other users' comments show up without a refresh.
function CommentSection({ recipeId }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [text, setText] = useState('')
  const [isSending, setIsSending] = useState(false)

  const fetchComments = useCallback((signal) => getComments(recipeId, signal), [recipeId])
  const { data, refetch } = useFetch(fetchComments, { pollMs: 5000 })
  const comments = [...(data ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/signin', { state: { from: location.pathname } })
      return
    }
    if (!text.trim()) return
    setIsSending(true)
    try {
      await addComment({ recipeId, userId: user.id, userName: user.displayName, text: text.trim() })
      setText('')
      refetch()
    } catch {
      showToast('Could not post your comment', 'danger')
    } finally {
      setIsSending(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await removeComment(id)
      refetch()
    } catch {
      showToast('Could not delete the comment', 'danger')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {comments.length === 0 && <p className="text-sm text-muted">No comment yet. Tell the cook how it went.</p>}
      <ul className="flex flex-col gap-4">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <Avatar name={comment.userName} size="sm" />
            <div className="flex-1">
              <p className="text-sm">
                <Link to={`/users/${comment.userId}`} className="font-semibold hover:text-primary">{comment.userName}</Link>
                <span className="ml-2 text-xs text-muted">{new Date(comment.createdAt).toLocaleDateString()}</span>
              </p>
              <p className="text-sm">{comment.text}</p>
            </div>
            {user?.id === comment.userId && (
              <Button size="sm" variant="secondary" aria-label="Delete comment" onClick={() => handleDelete(comment.id)}>×</Button>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="comment" className="text-sm font-semibold">Add a comment</label>
        <textarea
          id="comment"
          rows={2}
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={user ? 'Share your thoughts...' : 'Sign in to comment'}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isSending || (user && !text.trim())}>
            {user ? (isSending ? 'Posting...' : 'Post comment') : 'Sign in to comment'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CommentSection
