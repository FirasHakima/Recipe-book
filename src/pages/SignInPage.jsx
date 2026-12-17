import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import { AuthError } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import useDocumentTitle from '../hooks/useDocumentTitle'

const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

function SignInPage() {
  useDocumentTitle('Sign in')
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/recipes' // where the visitor wanted to go
  const [submitError, setSubmitError] = useState(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signInSchema) })

  if (user) return <Navigate to={from} replace />

  const onSubmit = async ({ email, password }) => {
    setSubmitError(null)
    try {
      await signIn(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setSubmitError(err instanceof AuthError ? err.message : 'Could not sign in. Is the API running?')
    }
  }

  return (
    <div className="mx-auto max-w-md p-4 sm:p-8">
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Demo account: amel@example.com / password123</p>
          </div>
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
          {submitError && <p role="alert" className="text-sm text-danger">{submitError}</p>}
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Sign in'}</Button>
          <p className="text-center text-sm text-muted">
            New here? <Link to="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
          </p>
        </form>
      </Card>
    </div>
  )
}

export default SignInPage
