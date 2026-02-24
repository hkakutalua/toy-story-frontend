import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useSessionStore } from './store/sessionStore'
import NicknameScreen from './pages/NicknameScreen'
import CatalogScreen from './pages/CatalogScreen'
import CartScreen from './pages/CartScreen'
import OrdersScreen from './pages/OrdersScreen'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const nickname = useSessionStore((s) => s.nickname)
  if (!nickname) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<NicknameScreen />} />
        <Route
          path="/catalog"
          element={
            <RequireAuth>
              <CatalogScreen />
            </RequireAuth>
          }
        />
        <Route
          path="/cart"
          element={
            <RequireAuth>
              <CartScreen />
            </RequireAuth>
          }
        />
        <Route
          path="/orders"
          element={
            <RequireAuth>
              <OrdersScreen />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
