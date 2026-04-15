import { useState } from 'react'
import PropTypes from 'prop-types'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { addToCart, clearCartError, clearLastAddedItem } from '../features/cart/cartSlice'

function ProductCard({ product }) {
  const dispatch = useAppDispatch()
  const { isLoading, error, lastAddedItem } = useAppSelector((state) => state.cart)
  const { user } = useAppSelector((state) => state.auth)
  const [showSuccess, setShowSuccess] = useState(false)

  const handleAddToCart = async () => {
    if (!user) {
      alert('Please login to add items to cart')
      return
    }

    try {
      await dispatch(addToCart({
        productId: product.id,
        userId: user.id,
        email: user.email,
        phone: '+1-555-0123' // You can make this dynamic
      })).unwrap()

      // Show success message
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)

      // Clear any previous errors
      dispatch(clearLastAddedItem())
    } catch (error) {
      console.error('Failed to add to cart:', error)
    }
  }

  const handleClearError = () => {
    dispatch(clearCartError())
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Product Image */}
      <div className="h-48 bg-linear-to-br from-purple-100 to-pink-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-6xl">
        {product.image}
      </div>

      {/* Product Info */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          {product.name}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            ${product.price}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={isLoading}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold rounded-lg transition duration-200 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <span>🛒</span>
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>

        {/* Success Message */}
        {showSuccess && lastAddedItem?.id === product.id && (
          <div className="mt-4 p-3 bg-green-100 dark:bg-green-900 border border-green-400 text-green-700 dark:text-green-200 rounded">
            ✅ Added to cart successfully!
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-200 rounded">
            <p>{error}</p>
            <button
              onClick={handleClearError}
              className="mt-2 text-sm underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    image: PropTypes.string.isRequired,
  }).isRequired,
}

export default ProductCard
