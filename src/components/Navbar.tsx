import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useSessionStore } from '../store/sessionStore'

export default function Navbar() {
  const totalItems = useCartStore((s) => s.totalItems())
  const nickname = useSessionStore((s) => s.nickname)
  const clearSession = useSessionStore((s) => s.clearSession)
  const clearCart = useCartStore((s) => s.clearCart)
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    clearCart()
    navigate('/')
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/catalog" className="text-xl font-bold hover:text-yellow-300 transition-colors">
          Toy Story Shop
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/catalog" className="hover:text-yellow-300 transition-colors text-sm font-medium">
            Catalog
          </Link>
          <Link to="/orders" className="hover:text-yellow-300 transition-colors text-sm font-medium">
            Orders
          </Link>
          <Link to="/cart" className="relative hover:text-yellow-300 transition-colors">
            <span className="text-2xl">🛒</span>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-blue-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <span className="text-sm text-blue-200">Hi, {nickname}!</span>
          <button
            onClick={handleLogout}
            className="text-sm text-blue-200 hover:text-white transition-colors"
          >
            Exit
          </button>
        </div>
      </div>
    </nav>
  )
}
