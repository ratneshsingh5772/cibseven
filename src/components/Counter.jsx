import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-8 bg-linear-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-lg">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
        Counter Demo
      </h2>
      <p className="text-lg text-gray-600 dark:text-gray-300">
        Count: <span className="font-bold text-purple-600">{count}</span>
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => setCount(count + 1)}
          className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition duration-200"
        >
          Increment
        </button>
        <button
          onClick={() => setCount(count - 1)}
          className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition duration-200"
        >
          Decrement
        </button>
        <button
          onClick={() => setCount(0)}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition duration-200"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
