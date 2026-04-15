import { useAppSelector } from '../store/hooks'
import { Navigate } from 'react-router-dom'
import Login from '../components/Login'

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth)

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Redirect to home if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/home" replace />
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            CIB Seven
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back! Please sign in to continue.
          </p>
        </div>
        <Login />
      </div>
    </div>
  )
}
