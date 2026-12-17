import { API_URL } from '../api'

// The only place where fetch is called.
export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.status === 204 ? null : response.json()
}

// json-server turns numeric-looking query values ("1") into numbers, so `?authorId=1` never matches string ids.
// Filtering on the client with String() comparison works for every id.
export const where = (field, value) => (item) => String(item[field]) === String(value)
