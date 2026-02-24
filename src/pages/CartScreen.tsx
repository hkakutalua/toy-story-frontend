import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import Navbar from '../components/Navbar'
import { useCartStore } from '../store/cartStore'
import { useSessionStore } from '../store/sessionStore'
import apiClient from '../api/client'
import type { PlaceOrderRequest } from '../types'

export default function CartScreen() {
  const { items, removeItem, updateQuantity, clearCart, totalAmount } = useCartStore()
  const { creditCards } = useSessionStore()
  const [selectedCard, setSelectedCard] = useState(creditCards[0]?.last4 ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleCheckout = async () => {
    if (!selectedCard) { setError('Please select a payment card'); return }
    if (items.length === 0) { setError('Your cart is empty'); return }

    setLoading(true)
    setError('')
    const idempotencyKey = uuidv4()
    const request: PlaceOrderRequest = {
      items: items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        quantity: i.quantity,
        unitPrice: i.product.price,
      })),
      totalAmount: totalAmount(),
      creditCardLast4: selectedCard,
    }

    try {
      await apiClient.post('/order', request, {
        headers: { 'Idempotence-Key': idempotencyKey },
      })
      clearCart()
      navigate('/orders')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setError(msg ?? 'Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <p className="text-6xl mb-4">🛒</p>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Time to find some toys!</p>
          <button
            onClick={() => navigate('/catalog')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Browse Catalog
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Cart</h2>

        <div className="bg-white rounded-xl shadow-md divide-y">
          {items.map((item) => (
            <div key={item.product.id} className="p-4 flex items-center gap-4">
              <div className="text-3xl">🧸</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 truncate">{item.product.name}</p>
                <p className="text-blue-600 font-medium">${item.product.price.toFixed(2)} each</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-bold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  disabled={item.quantity >= item.product.availableQuantity}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-40 text-gray-700 font-bold transition-colors"
                >
                  +
                </button>
              </div>
              <div className="text-right min-w-[70px]">
                <p className="font-bold text-gray-800">${(item.product.price * item.quantity).toFixed(2)}</p>
                <button
                  onClick={() => removeItem(item.product.id)}
                  className="text-red-400 hover:text-red-600 text-xs transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-md mt-4 p-6">
          <div className="flex justify-between items-center text-xl font-bold mb-4">
            <span>Total</span>
            <span className="text-blue-600">${totalAmount().toFixed(2)}</span>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Pay with</label>
            <div className="space-y-2">
              {creditCards.map((card) => (
                <label key={card.last4} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="card"
                    value={card.last4}
                    checked={selectedCard === card.last4}
                    onChange={() => setSelectedCard(card.last4)}
                    className="text-blue-600"
                  />
                  <span className="text-gray-700">{card.label}</span>
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold py-3 rounded-lg text-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                Placing Order...
              </>
            ) : (
              'Complete Order'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
