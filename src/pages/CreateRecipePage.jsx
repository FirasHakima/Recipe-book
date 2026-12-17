import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Textarea from '../components/ui/Textarea'
import { categories } from '../data/categories'
import { createRecipe } from '../services/recipeService'
import { parseIngredients, parseSteps } from '../utils/ingredients'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import useDocumentTitle from '../hooks/useDocumentTitle'

const recipeSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  category: z.string().min(1, 'Choose a category'),
  time: z.coerce.number().int().min(1, 'Enter the time in minutes'),
  servings: z.coerce.number().int().min(1, 'At least 1 serving').max(24, 'At most 24 servings'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  ingredients: z.string().refine((v) => parseIngredients(v).length >= 2, 'Add at least 2 ingredients, one per line'),
  steps: z.string().refine((v) => parseSteps(v).length >= 1, 'Add at least 1 step, one per line'),
})

function CreateRecipePage() {
  useDocumentTitle('Share a recipe')
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user } = useAuth()
  const [submitError, setSubmitError] = useState(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(recipeSchema) })

  const onSubmit = async (values) => {
    setSubmitError(null)
    try {
      await createRecipe({
        ...values,
        ingredients: parseIngredients(values.ingredients),
        steps: parseSteps(values.steps),
        authorId: user.id,
        authorName: user.displayName,
        createdAt: new Date().toISOString(),
      })
      showToast('Recipe shared')
      navigate('/recipes')
    } catch {
      setSubmitError('Could not share the recipe. Is the API running?')
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <nav className="mb-4 text-sm" aria-label="Breadcrumb">
        <Link to="/recipes" className="text-primary hover:underline">Recipes</Link>
        <span className="mx-2 text-muted">/</span>
        <span className="text-muted">Share a recipe</span>
      </nav>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <h1 className="text-2xl font-bold">Share a recipe</h1>

          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select label="Category" placeholder="Choose" options={categories.filter((c) => c !== 'All')} error={errors.category?.message} {...register('category')} />
            <Input label="Time (minutes)" type="number" error={errors.time?.message} {...register('time')} />
            <Input label="Servings" type="number" error={errors.servings?.message} {...register('servings')} />
          </div>
          <Textarea label="Description" rows={2} error={errors.description?.message} {...register('description')} />
          <Textarea
            label="Ingredients"
            hint="One per line, quantity first so servings can be scaled: 200 g flour, 2 eggs, salt"
            error={errors.ingredients?.message}
            {...register('ingredients')}
          />
          <Textarea label="Steps" hint="One step per line" error={errors.steps?.message} {...register('steps')} />

          {submitError && <p className="text-sm text-danger">{submitError}</p>}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => navigate('/recipes')}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sharing...' : 'Share recipe'}</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export default CreateRecipePage
