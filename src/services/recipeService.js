import { request } from './http'

export const getRecipes = (signal) => request('/recipes', { signal })
export const getRecipe = (id, signal) => request(`/recipes/${id}`, { signal })
export const createRecipe = (data) =>
  request('/recipes', { method: 'POST', body: JSON.stringify({ ...data, favorite: false }) })
export const updateRecipe = (id, changes) =>
  request(`/recipes/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
export const deleteRecipe = (id) => request(`/recipes/${id}`, { method: 'DELETE' })
