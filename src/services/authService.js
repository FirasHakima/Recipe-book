import { request, where } from './http'
import { hashPassword } from '../utils/crypto'

export class AuthError extends Error {
  constructor(field, message) {
    super(message)
    this.field = field
  }
}

const stripHash = ({ passwordHash: _hash, ...user }) => {
  void _hash
  return user
}
const byEmail = (email) => request(`/users?email=${encodeURIComponent(email.toLowerCase())}`)

export async function signUp({ displayName, username, email, password }) {
  const [sameEmail, allUsers] = await Promise.all([byEmail(email), request('/users')])
  const sameName = allUsers.filter(where('username', username))
  if (sameEmail.length) throw new AuthError('email', 'This email is already used')
  if (sameName.length) throw new AuthError('username', 'This username is taken')
  const created = await request('/users', {
    method: 'POST',
    body: JSON.stringify({
      displayName,
      username,
      email: email.toLowerCase(),
      passwordHash: await hashPassword(password),
      bio: '',
      createdAt: new Date().toISOString(),
    }),
  })
  return stripHash(created)
}

export async function signIn(email, password) {
  const [user] = await byEmail(email)
  if (!user || user.passwordHash !== (await hashPassword(password))) {
    throw new AuthError('password', 'Wrong email or password')
  }
  return stripHash(user)
}

export const updateBio = (id, bio) =>
  request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify({ bio }) })
