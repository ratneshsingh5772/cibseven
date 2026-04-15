import { useEffect, useState } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { fetchActiveCart, createNewCart, addItemToCart, removeFromCart } from '../features/cart/cartSlice'
import Navbar from '../components/Navbar'

export default function Cart() {
  const dispatch = useAppDispatch()
  const { activeCart, cartExists, isLoading, error, products } = useAppSelector((state) => state.cart)
  const { user } = useAppSelector((state) => state.auth)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)

  // Extract userId from user object (assuming it has an id field)
  const userId = user?.id || user?.userId || 'unknown'
  const userEmail = user?.email || user?.sub || 'unknown@example.com'
  const userPhone = user?.phone || '+1-555-0123'

  // Fetch active cart on component mount
  useEffect(() => {
    if (userId && userId !== 'unknown') {
      dispatch(fetchActiveCart({ userId }))
    }
  }, [dispatch, userId])

  const handleCreateCart = async () => {
    await dispatch(createNewCart({ userId, email: userEmail, phone: userPhone }))
  }

  const handleAddItem = async () => {
    if (!selectedProduct || !activeCart) return

    const product = products.find(p => p.id === selectedProduct)
    if (!product) return

    await dispatch(addItemToCart({
      cartId: activeCart.id,
      sku: `SKU-${selectedProduct.toUpperCase()}`,
      name: product.name,
      quantity: parseInt(quantity),
      price: product.price
    }))

    // Reset form
    setSelectedProduct(null)
    setQuantity(1)
  }

  const handleRemoveItem = (itemId) => {
    if (activeCart) {
      dispatch(removeFromCart({ cartId: activeCart.id, itemId }))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Your Cart</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* No Active Cart - Show Create Cart Option */}
        {!cartExists && !isLoading && (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              No Active Cart
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create a cart to start shopping
            </p>
            <button
              onClick={handleCreateCart}
              disabled={isLoading}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold rounded-lg transition duration-200"
            >
              {isLoading ? 'Creating Cart...' : 'Create New Cart'}
            </button>
          </div>
        )}

        {/* Active Cart - Show Cart Contents */}
        {cartExists && activeCart && (
          <div className="space-y-8">
            {/* Cart Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Cart ID: {activeCart.id}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  Items in Cart: {activeCart.items?.length || 0}
                </p>
              </div>

              {/* Cart Items */}
              {activeCart.items && activeCart.items.length > 0 ? (
                <div className="space-y-4">
                  {activeCart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-4xl">📦</div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {item.name}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            SKU: {item.sku}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            ${item.price} each
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={isLoading}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg transition duration-200"
                        >
                          {isLoading ? 'Removing...' : 'Remove'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400">
                    Your cart is empty. Add items below!
                  </p>
                </div>
              )}

              {/* Cart Total */}
              <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-semibold text-gray-900 dark:text-white">
                    Total:
                  </span>
                  <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    ${(activeCart.totalValue || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="mt-8 flex justify-end">
                <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition duration-200">
                  Proceed to Checkout
                </button>
              </div>
            </div>

            {/* Add Item Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Add Items to Cart
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Product
                  </label>
                  <select
                    value={selectedProduct || ''}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                  >
                    <option value="">Choose a product...</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - ${product.price.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                  />
                </div>

                <button
                  onClick={handleAddItem}
                  disabled={!selectedProduct || isLoading}
                  className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold rounded-lg transition duration-200"
                >
                  {isLoading ? 'Adding Item...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !activeCart && (
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading cart...</p>
          </div>
        )}
      </div>
    </div>
  )
}