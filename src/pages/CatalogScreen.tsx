import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { useCartStore } from '../store/cartStore'
import type { Product } from '../types'
import apiClient from '../api/client'

export default function CatalogScreen() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { items, addItem, updateQuantity } = useCartStore()

  useEffect(() => {
    apiClient.get<Product[]>('/catalog')
      .then((res) => setProducts(res.data))
      .catch(() => setError('Failed to load catalog. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  const getCartQuantity = (productId: string) =>
    items.find((i) => i.product.id === productId)?.quantity ?? 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Our Toys</h2>
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => {
            const qty = getCartQuantity(product.id)
            const outOfStock = product.availableQuantity === 0
            return (
              <div key={product.id} className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
                <div className="h-48 bg-gradient-to-br from-blue-100 to-yellow-100 flex items-center justify-center text-6xl">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    '🧸'
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-800 text-lg">{product.name}</h3>
                  {product.description && (
                    <p className="text-gray-500 text-sm mt-1 flex-1">{product.description}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-blue-600 font-bold text-xl">${product.price.toFixed(2)}</span>
                    <span className={`text-xs ${outOfStock ? 'text-red-500' : 'text-green-600'}`}>
                      {outOfStock ? 'Out of stock' : `${product.availableQuantity} left`}
                    </span>
                  </div>
                  <div className="mt-3">
                    {qty === 0 ? (
                      <button
                        onClick={() => addItem(product)}
                        disabled={outOfStock}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-2 rounded-lg transition-colors"
                      >
                        Add to Cart
                      </button>
                    ) : (
                      <div className="flex items-center justify-between border border-blue-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(product.id, qty - 1)}
                          className="w-10 h-10 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xl transition-colors"
                        >
                          −
                        </button>
                        <span className="font-bold text-gray-700">{qty}</span>
                        <button
                          onClick={() => qty < product.availableQuantity ? addItem(product) : null}
                          disabled={qty >= product.availableQuantity}
                          className="w-10 h-10 bg-blue-50 hover:bg-blue-100 disabled:bg-gray-100 text-blue-700 font-bold text-xl transition-colors"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
