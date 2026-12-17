import { request, where } from './http'

export const getRecipes = (signal) => request('/recipes', { signal })
export const getRecipe = (id, signal) => request(`/recipes/${id}`, { signal })
export const getRecipesByAuthor = async (authorId, signal) =>
  (await request('/recipes', { signal })).filter(where('authorId', authorId))
export const createRecipe = (data) => request('/recipes', { method: 'POST', body: JSON.stringify(data) })
export const deleteRecipe = (id) => request(`/recipes/${id}`, { method: 'DELETE' })
