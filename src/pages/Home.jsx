import Counter from '../components/Counter'
import ProductsList from '../components/ProductsList'

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-purple-600 to-pink-600 text-white py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Welcome to CIB Seven
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-purple-100">
            Discover amazing products and add them to your cart
          </p>
          <button className="px-8 py-3 bg-white text-purple-600 font-bold rounded-lg hover:bg-gray-100 transition duration-200">
            Shop Now
          </button>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <ProductsList />
      </section>

      {/* Counter Demo */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Interactive Demo
          </h2>
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              <Counter />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="mb-2">
            Made with ❤️ using React 19, Vite, and Tailwind CSS
          </p>
          <p className="text-gray-400">© 2026 CIB Seven. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
