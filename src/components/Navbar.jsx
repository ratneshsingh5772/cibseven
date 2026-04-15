import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logoutUser } from '../features/auth/authSlice'

export default function Navbar() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { cartItems } = useAppSelector((state) => state.cart)

  const handleLogout = () => {
    dispatch(logoutUser())
  }

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/home" className="shrink-0">
              <h1 className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                CIB Seven
              </h1>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link
                to="/home"
                className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition"
              >
                Home
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Welcome, {user.firstName}
              </span>
            )}
            {/* Cart Indicator */}
            <Link to="/cart" className="relative">
              <button className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition p-2">
                🛒
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
