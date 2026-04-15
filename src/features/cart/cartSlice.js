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

// Async thunk for creating new cart
export const createNewCart = createAsyncThunk(
  'cart/createNewCart',
  async ({ userId, email, phone }, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token

      if (!token) {
        throw new Error('Authentication required')
      }

      const cartData = {
        userId,
        email,
        phone,
        items: [],
        totalValue: 0,
        isVip: false
      }

      const response = await fetch('http://localhost:8081/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(cartData),
      })

      if (!response.ok) {
        throw new Error('Failed to create cart')
      }

      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Async thunk for adding item to existing cart
export const addItemToCart = createAsyncThunk(
  'cart/addItemToCart',
  async ({ cartId, sku, name, quantity, price }, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token

      if (!token) {
        throw new Error('Authentication required')
      }

      const itemData = {
        sku,
        name,
        quantity,
        price
      }

      const response = await fetch(`http://localhost:8081/cart/${cartId}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(itemData),
      })

      if (!response.ok) {
        throw new Error('Failed to add item to cart')
      }

      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Async thunk for adding item to cart (legacy)
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, userId, email, phone }, { getState, rejectWithValue }) => {
    try {
      const state = getState()
      const token = state.auth.token

      if (!token) {
        throw new Error('Authentication required')
      }

      const product = initialProducts.find(p => p.id === productId)
      if (!product) {
        throw new Error('Product not found')
      }

      const cartData = {
        userId: userId || 'user_001',
        email: email || 'john.doe@example.com',
        phone: phone || '+1-555-0123',
        items: [productId],
        totalValue: product.price,
        isVip: false
      }

      const response = await fetch('http://localhost:8081/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(cartData),
      })

      if (!response.ok) {
        throw new Error('Failed to add item to cart')
      }

      const data = await response.json()
      return { ...data, product }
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
    cartItems: [],
    activeCart: null,
    isLoading: false,
    error: null,
    lastAddedItem: null,
    cartExists: false,
  },
  reducers: {
    clearCartError: (state) => {
      state.error = null
    },
    clearLastAddedItem: (state) => {
      state.lastAddedItem = null
    },
  },
  extraReducers: (builder) => {
    builder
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
      // Create new cart cases
      .addCase(createNewCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createNewCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.activeCart = action.payload
        state.cartExists = true
        state.error = null
      })
      .addCase(createNewCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Add item to cart cases
      .addCase(addItemToCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addItemToCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.activeCart = action.payload
        state.error = null
      })
      .addCase(addItemToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Add to cart cases (legacy)
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.cartItems.push(action.payload)
        state.lastAddedItem = action.payload.product
        state.error = null
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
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

export const { clearCartError, clearLastAddedItem } = cartSlice.actions
export default cartSlice.reducer

