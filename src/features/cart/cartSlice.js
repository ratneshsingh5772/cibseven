import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// Mock products data (in a real app, this would come from an API)
const initialProducts = [
  {
    id: 'book',
    name: 'Programming Book',
    price: 29.99,
    description: 'Learn modern programming techniques',
    image: '📚'
  },
  {
    id: 'pen',
    name: 'Premium Pen',
    price: 19.99,
    description: 'High-quality writing instrument',
    image: '✒️'
  },
  {
    id: 'laptop',
    name: 'Developer Laptop',
    price: 1299.99,
    description: 'Powerful laptop for development',
    image: '💻'
  },
  {
    id: 'headphones',
    name: 'Wireless Headphones',
    price: 199.99,
    description: 'Premium audio experience',
    image: '🎧'
  },
  {
    id: 'coffee',
    name: 'Coffee Mug',
    price: 14.99,
    description: 'Developer coffee mug',
    image: '☕'
  },
  {
    id: 'keyboard',
    name: 'Mechanical Keyboard',
    price: 149.99,
    description: 'RGB mechanical keyboard',
    image: '⌨️'
  }
]

// Helper: load cart items from localStorage
const loadCartFromStorage = () => {
  try {
    const stored = localStorage.getItem('cartItems')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

// Helper: save cart items to localStorage
const saveCartToStorage = (items) => {
  localStorage.setItem('cartItems', JSON.stringify(items))
}

// Async thunk: Final Checkout — POST all localStorage items to API
export const finalCheckout = createAsyncThunk(
  'cart/finalCheckout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token
      const user = state.auth.user
      const cartItems = state.cart.cartItems

      if (!token) {
        throw new Error('Authentication required. Please login again.')
      }

      if (cartItems.length === 0) {
        throw new Error('Cart is empty. Add items before checkout.')
      }

      const userId = user?.id || user?.userId
      const email = user?.email || user?.sub
      const phone = user?.phone || '+1-555-0123'

      const cartPayload = {
        userId,
        email,
        phone,
        items: cartItems.map(item => ({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        totalValue: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        isVip: false
      }

      const response = await fetch('http://localhost:8081/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(cartPayload),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Checkout failed: ${response.status} ${errorText}`)
      }

      const data = await response.json()

      // Clear localStorage cart after successful API call
      localStorage.removeItem('cartItems')

      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Async thunk for fetching active cart
export const fetchActiveCart = createAsyncThunk(
  'cart/fetchActiveCart',
  async ({ userId }, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token

      if (!token) {
        throw new Error('Authentication required')
      }

      if (!userId) {
        throw new Error('User ID required')
      }

      const response = await fetch(`http://localhost:8081/cart/user/${userId}/active`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.status === 404) {
        return null // No active cart found
      }

      if (!response.ok) {
        throw new Error('Failed to fetch active cart')
      }

      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Async thunk for removing item from cart
export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async ({ cartId, itemId }, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token

      if (!token) {
        throw new Error('Authentication required')
      }

      const response = await fetch(`http://localhost:8081/cart/remove/${cartId}/${itemId}`, {
        method: 'DELETE',
        headers: {
          'accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to remove item from cart')
      }

      const data = await response.json()
      return { cartId, itemId, data }
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    products: initialProducts,
    cartItems: loadCartFromStorage(),
    activeCart: null,
    isLoading: false,
    error: null,
    lastAddedItem: null,
    cartExists: false,
    checkoutSuccess: false,
  },
  reducers: {
    clearCartError: (state) => {
      state.error = null
    },
    clearLastAddedItem: (state) => {
      state.lastAddedItem = null
    },
    clearCheckoutSuccess: (state) => {
      state.checkoutSuccess = false
    },
    // Add item to localStorage cart
    addItemToLocalCart: (state, action) => {
      const { sku, name, quantity, price } = action.payload
      const existingIndex = state.cartItems.findIndex(item => item.sku === sku)
      if (existingIndex >= 0) {
        state.cartItems[existingIndex].quantity += quantity
      } else {
        state.cartItems.push({ sku, name, quantity, price })
      }
      saveCartToStorage(state.cartItems)
      state.lastAddedItem = action.payload
    },
    // Remove item from localStorage cart
    removeItemFromLocalCart: (state, action) => {
      const sku = action.payload
      state.cartItems = state.cartItems.filter(item => item.sku !== sku)
      saveCartToStorage(state.cartItems)
    },
    // Update quantity of item in localStorage cart
    updateItemQuantity: (state, action) => {
      const { sku, quantity } = action.payload
      const item = state.cartItems.find(item => item.sku === sku)
      if (item) {
        item.quantity = quantity
        if (item.quantity <= 0) {
          state.cartItems = state.cartItems.filter(i => i.sku !== sku)
        }
        saveCartToStorage(state.cartItems)
      }
    },
    // Clear entire localStorage cart
    clearLocalCart: (state) => {
      state.cartItems = []
      localStorage.removeItem('cartItems')
    },
  },
  extraReducers: (builder) => {
    builder
      // Final checkout cases
      .addCase(finalCheckout.pending, (state) => {
        state.isLoading = true
        state.error = null
        state.checkoutSuccess = false
      })
      .addCase(finalCheckout.fulfilled, (state, action) => {
        state.isLoading = false
        state.activeCart = action.payload
        state.cartExists = true
        state.cartItems = []
        state.checkoutSuccess = true
        state.error = null
      })
      .addCase(finalCheckout.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.checkoutSuccess = false
      })
      // Fetch active cart cases
      .addCase(fetchActiveCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchActiveCart.fulfilled, (state, action) => {
        state.isLoading = false
        if (action.payload) {
          state.activeCart = action.payload
          state.cartExists = true
        } else {
          state.activeCart = null
          state.cartExists = false
        }
        state.error = null
      })
      .addCase(fetchActiveCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.activeCart = null
        state.cartExists = false
      })
      // Remove from cart cases
      .addCase(removeFromCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.cartItems = state.cartItems.filter(item => item.id !== action.payload.cartId)
        state.error = null
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})

export const {
  clearCartError,
  clearLastAddedItem,
  clearCheckoutSuccess,
  addItemToLocalCart,
  removeItemFromLocalCart,
  updateItemQuantity,
  clearLocalCart
} = cartSlice.actions
export default cartSlice.reducer

