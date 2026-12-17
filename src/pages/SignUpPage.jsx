import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import { AuthError } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import useDocumentTitle from '../hooks/useDocumentTitle'

const signUpSchema = z
  .object({
    displayName: z.string().trim().min(2, 'Enter your name'),
    username: z.string().regex(/^[a-z0-9_]{3,20}$/, '3-20 characters: lowercase letters, digits or _'),
    email: z.email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

function SignUpPage() {
  useDocumentTitle('Sign up')
  const { user, signUp } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signUpSchema) })

  if (user) return <Navigate to="/recipes" replace />

  const onSubmit = async ({ confirmPassword: _confirm, ...values }) => {
    void _confirm
    setSubmitError(null)
    try {
      await signUp(values)
      showToast('Welcome to Recipe Book')
      navigate('/recipes')
    } catch (err) {
      if (err instanceof AuthError) setError(err.field, { message: err.message })
      else setSubmitError('Could not create your account. Is the API running?')
    }
  }

  return (
    <div className="mx-auto max-w-md p-4 sm:p-8">
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-muted">Share recipes, follow cooks and chat with them.</p>
          </div>
          <Input label="Name" autoComplete="name" error={errors.displayName?.message} {...register('displayName')} />
          <Input label="Username" autoComplete="username" placeholder="amel_cooks" error={errors.username?.message} {...register('username')} />
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <Input label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          {submitError && <p className="text-sm text-danger">{submitError}</p>}
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account...' : 'Create account'}</Button>
          <p className="text-center text-sm text-muted">
            Already a member? <Link to="/signin" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </form>
      </Card>
    </div>
  )
}

export default SignUpPage
