import { useEffect, useState, useCallback } from 'react'
import Navbar from '../components/Navbar'
import type { Order } from '../types'
import apiClient from '../api/client'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
}

const DELIVERY_COLORS: Record<string, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-800',
  IN_TRANSIT: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

interface OrderDetailProps {
  order: Order
  onClose: () => void
}

function OrderDetail({ order, onClose }: OrderDetailProps) {
  const [detail, setDetail] = useState<Order | null>(null)
  const [invoice, setInvoice] = useState<string | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [loadingInvoice, setLoadingInvoice] = useState(false)

  useEffect(() => {
    apiClient.get<Order>(`/orders/${order.id}`)
      .then((res) => setDetail(res.data))
      .finally(() => setLoadingDetail(false))
  }, [order.id])

  const loadInvoice = () => {
    setLoadingInvoice(true)
    apiClient.get<string>(`/orders/${order.id}/invoice`, {
      headers: { Accept: 'text/plain' },
      responseType: 'text',
    })
      .then((res) => setInvoice(res.data))
      .catch(() => setInvoice('Invoice not yet available'))
      .finally(() => setLoadingInvoice(false))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800">Order Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        <div className="p-6">
          {loadingDetail ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : detail ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Order ID</p>
                  <p className="font-mono text-xs text-gray-700 break-all">{detail.id}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[detail.status] ?? 'bg-gray-100 text-gray-700'}`}>
                    {detail.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-500">Card</p>
                  <p className="text-gray-700">ending in {detail.creditCardLast4}</p>
                </div>
                <div>
                  <p className="text-gray-500">Total</p>
                  <p className="font-bold text-blue-600">${Number(detail.totalAmount).toFixed(2)}</p>
                </div>
              </div>

              {detail.delivery && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="font-semibold text-blue-800 mb-1">Delivery</p>
                  <div className="flex gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Status</p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${DELIVERY_COLORS[detail.delivery.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {detail.delivery.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500">Est. Delivery</p>
                      <p className="text-gray-700">{formatDate(detail.delivery.estimatedDelivery)}</p>
                    </div>
                  </div>
                </div>
              )}

              {detail.items && detail.items.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Items</p>
                  <div className="space-y-2">
                    {detail.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm border-b pb-2 last:border-0">
                        <span className="text-gray-700">{item.productName} × {item.quantity}</span>
                        <span className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detail.status === 'COMPLETED' && (
                <div>
                  <button
                    onClick={loadInvoice}
                    disabled={loadingInvoice}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                  >
                    {loadingInvoice ? 'Loading invoice...' : 'View Invoice'}
                  </button>
                  {invoice && (
                    <pre className="mt-3 bg-gray-50 border rounded-lg p-4 text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                      {invoice}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">Failed to load order details.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const fetchOrders = useCallback(() => {
    apiClient.get<Order[]>('/orders')
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 5000)
    return () => clearInterval(interval)
  }, [fetchOrders])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Orders</h2>
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        )}
        {!loading && orders.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-5xl mb-4">📦</p>
            <p className="text-xl">No orders yet. Time to shop!</p>
          </div>
        )}
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl shadow-md p-5 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedOrder(order)}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="font-mono text-xs text-gray-400">{order.id}</p>
                  <p className="text-gray-600 text-sm mt-0.5">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-blue-600 text-lg">${Number(order.totalAmount).toFixed(2)}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                    {order.status}
                  </span>
                  <span className="text-gray-400 text-sm">View →</span>
                </div>
              </div>
              <p className="text-gray-500 text-xs mt-2">Card ending in {order.creditCardLast4}</p>
            </div>
          ))}
        </div>
      </div>
      {selectedOrder && (
        <OrderDetail order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
    </div>
  )
}
