import { request, where } from './http'

export const getShoppingItems = async (userId, signal) =>
  (await request('/shopping', { signal })).filter(where('userId', userId))
export const addShoppingItem = (item) =>
  request('/shopping', { method: 'POST', body: JSON.stringify({ ...item, done: false }) })
export const setItemDone = (id, done) =>
  request(`/shopping/${id}`, { method: 'PATCH', body: JSON.stringify({ done }) })
export const deleteShoppingItem = (id) => request(`/shopping/${id}`, { method: 'DELETE' })
