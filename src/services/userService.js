import { request } from './http'

// Never expose password hashes to components.
const strip = ({ passwordHash: _hash, ...user }) => {
  void _hash
  return user
}
export const getUsers = async (signal) => (await request('/users', { signal })).map(strip)
export const getUser = async (id, signal) => strip(await request(`/users/${id}`, { signal }))
