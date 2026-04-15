import { useAppSelector } from '../store/hooks'
import ProductCard from './ProductCard'

export default function ProductsList() {
  const { products } = useAppSelector((state) => state.cart)

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Our Products
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Discover our amazing collection of products
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            No Products Available
          </h3>
          <p className="text-gray-600 dark:text-gray-300">
            Check back later for new products!
          </p>
        </div>
      )}
    </div>
  )
}
