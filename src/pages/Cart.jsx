import { useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import {
  removeItemFromLocalCart,
  updateItemQuantity,
  clearLocalCart,
  finalCheckout,
  clearCheckoutSuccess,
  clearCartError
} from '../features/cart/cartSlice'
import Navbar from '../components/Navbar'

export default function Cart() {
  const dispatch = useAppDispatch()
  const { cartItems, activeCart, isLoading, error, checkoutSuccess } = useAppSelector((state) => state.cart)
  const { user } = useAppSelector((state) => state.auth)

  // Clear checkout success when leaving page
  useEffect(() => {
    return () => {
      dispatch(clearCheckoutSuccess())
    }
  }, [dispatch])

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  const handleQuantityChange = (sku, newQuantity) => {
    if (newQuantity <= 0) {
      dispatch(removeItemFromLocalCart(sku))
    } else {
      dispatch(updateItemQuantity({ sku, quantity: newQuantity }))
    }
  }

  const handleRemoveItem = (sku) => {
    dispatch(removeItemFromLocalCart(sku))
  }

  const handleClearCart = () => {
    dispatch(clearLocalCart())
  }

  const handleFinalCheckout = () => {
    dispatch(clearCartError())
    dispatch(finalCheckout())
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Your Cart</h1>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => dispatch(clearCartError())} className="text-red-700 font-bold hover:text-red-900">✕</button>
          </div>
        )}

        {/* Checkout Success */}
        {checkoutSuccess && activeCart && (
          <div className="mb-6 p-6 bg-green-50 dark:bg-green-900/20 border border-green-400 rounded-lg">
            <h2 className="text-xl font-bold text-green-700 dark:text-green-300 mb-3">
              Cart submitted successfully!
            </h2>
            <div className="text-sm text-green-600 dark:text-green-400 space-y-1">
              <p>Cart ID: <span className="font-mono">{activeCart.id}</span></p>
              <p>Status: <span className="font-semibold">{activeCart.status}</span></p>
              <p>Items: {activeCart.items?.length || 0}</p>
              <p>Total: ${activeCart.totalValue?.toFixed(2)}</p>
            </div>
          </div>
        )}

        {/* Empty Cart */}
        {cartItems.length === 0 && !checkoutSuccess && (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              Your cart is empty
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Add items from the home page to get started
            </p>
          </div>
        )}

        {/* Cart Items */}
        {cartItems.length > 0 && (
          <div className="space-y-6">
            {/* Items List */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'} in Cart
                </h2>
                <button
                  onClick={handleClearCart}
                  className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {cartItems.map((item) => (
                  <div key={item.sku} className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        SKU: {item.sku}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        ${item.price.toFixed(2)} each
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-3 mx-4">
                      <button
                        onClick={() => handleQuantityChange(item.sku, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-semibold text-gray-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.sku, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      >
                        +
                      </button>
                    </div>

                    {/* Item Total + Remove */}
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => handleRemoveItem(item.sku)}
                        className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Summary & Final Checkout */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal ({cartItems.reduce((sum, i) => sum + i.quantity, 0)} items)</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between">
                  <span className="text-xl font-bold text-gray-900 dark:text-white">Total</span>
                  <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                    ${calculateTotal().toFixed(2)}
                  </span>
                </div>
              </div>

              {!user && (
                <p className="text-sm text-red-500 mb-4">Please login to proceed with checkout.</p>
              )}

              <button
                onClick={handleFinalCheckout}
                disabled={isLoading || !user || cartItems.length === 0}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 text-lg"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                    <span>Processing...</span>
                  </span>
                ) : (
                  'Final Checkout'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && cartItems.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Processing...</p>
          </div>
        )}
      </div>
    </div>
  )
}