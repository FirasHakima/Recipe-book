import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import { getMessages, sendMessage } from '../services/messageService'
import { getUsers } from '../services/userService'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import useFetch from '../hooks/useFetch'
import useDocumentTitle from '../hooks/useDocumentTitle'

const formatTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function MessagesPage() {
  useDocumentTitle('Messages')
  const { userId } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const threadRef = useRef(null)

  const fetchMessages = useCallback((signal) => getMessages(user.id, signal), [user.id])
  const { data: messages, refetch } = useFetch(fetchMessages, { pollMs: 4000 }) // near real time
  const { data: users } = useFetch(getUsers)

  const usersById = useMemo(() => new Map((users ?? []).map((u) => [u.id, u])), [users])
  const partner = userId ? usersById.get(userId) : null

  // One entry per person I talk to, with the last message, most recent first.
  const conversations = useMemo(() => {
    const byPartner = new Map()
    for (const message of messages ?? []) {
      byPartner.set(message.fromId === user.id ? message.toId : message.fromId, message)
    }
    return [...byPartner.entries()].sort((a, b) => b[1].createdAt.localeCompare(a[1].createdAt))
  }, [messages, user.id])

  const thread = useMemo(
    () => (messages ?? []).filter((m) => (m.fromId === user.id && m.toId === userId) || (m.fromId === userId && m.toId === user.id)),
    [messages, user.id, userId],
  )

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [thread.length, userId])

  const handleSend = async (event) => {
    event.preventDefault()
    if (!text.trim() || !partner) return
    setIsSending(true)
    try {
      await sendMessage({ fromId: user.id, toId: partner.id, text: text.trim() })
      setText('')
      refetch()
    } catch {
      showToast('Could not send your message', 'danger')
    } finally {
      setIsSending(false)
    }
  }

  const others = (users ?? []).filter((u) => u.id !== user.id)

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <h1 className="mb-4 text-3xl font-bold">Messages</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <aside className={`flex flex-col gap-3 ${userId ? 'hidden md:flex' : ''}`}>
          <div className="flex flex-col gap-1">
            <label htmlFor="new-chat" className="text-sm font-semibold">Start a conversation</label>
            <select
              id="new-chat"
              value=""
              onChange={(e) => e.target.value && navigate(`/messages/${e.target.value}`)}
              className="rounded-lg border border-border bg-white px-3 py-2"
            >
              <option value="">Choose a cook...</option>
              {others.map((u) => <option key={u.id} value={u.id}>{u.displayName} (@{u.username})</option>)}
            </select>
          </div>
          <ul className="overflow-hidden rounded-xl border border-border bg-white">
            {conversations.length === 0 && <li className="p-4 text-sm text-muted">No conversation yet.</li>}
            {conversations.map(([partnerId, last]) => {
              const other = usersById.get(partnerId)
              return (
                <li key={partnerId} className="border-b border-border last:border-0">
                  <Link to={`/messages/${partnerId}`} className={`flex items-center gap-3 p-3 hover:bg-background ${partnerId === userId ? 'bg-primary-soft' : ''}`}>
                    <Avatar name={other?.displayName} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{other?.displayName ?? 'Unknown'}</span>
                      <span className="block truncate text-sm text-muted">{last.fromId === user.id ? 'You: ' : ''}{last.text}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </aside>

        <section className={`md:col-span-2 ${userId ? '' : 'hidden md:block'}`}>
          {!partner ? (
            <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center text-muted">
              Pick a conversation or start a new one.
            </div>
          ) : (
            <div className="flex h-[28rem] flex-col overflow-hidden rounded-xl border border-border bg-white">
              <header className="flex items-center gap-3 border-b border-border p-3">
                <Button size="sm" variant="secondary" className="md:hidden" onClick={() => navigate('/messages')}>Back</Button>
                <Avatar name={partner.displayName} size="sm" />
                <Link to={`/users/${partner.id}`} className="font-semibold hover:text-primary">{partner.displayName}</Link>
              </header>

              <div ref={threadRef} className="flex flex-1 flex-col gap-2 overflow-y-auto p-4" aria-live="polite">
                {thread.length === 0 && <p className="m-auto text-sm text-muted">Say hello to {partner.displayName}.</p>}
                {thread.map((message) => {
                  const mine = message.fromId === user.id
                  return (
                    <div key={message.id} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? 'self-end bg-primary text-white' : 'self-start bg-background'}`}>
                      <p>{message.text}</p>
                      {message.recipeId && (
                        <Link to={`/recipes/${message.recipeId}`} className={`mt-1 block font-semibold underline ${mine ? 'text-white' : 'text-primary'}`}>
                          View recipe: {message.recipeTitle}
                        </Link>
                      )}
                      <p className={`mt-1 text-[11px] ${mine ? 'text-white/70' : 'text-muted'}`}>{formatTime(message.createdAt)}</p>
                    </div>
                  )
                })}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-3">
                <label htmlFor="message" className="sr-only">Message</label>
                <input
                  id="message"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={500}
                  placeholder="Write a message..."
                  className="flex-1 rounded-lg border border-border px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <Button type="submit" disabled={isSending || !text.trim()}>Send</Button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default MessagesPage
