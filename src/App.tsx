import { Link, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from './auth/AuthContext'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import MyVehicles from './pages/MyVehicles'
import Register from './pages/Register'
import Sell from './pages/Sell'
import SellerPage from './pages/SellerPage'
import VehicleDetail from './pages/VehicleDetail'

export default function App() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()

  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold text-blue-600">
            {t('app.name')}
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link to="/vender" className="font-medium text-blue-600 hover:underline">
              {t('nav.sell')}
            </Link>
            {user ? (
              <>
                <Link to="/mis-autos" className="font-medium text-blue-600 hover:underline">
                  {t('nav.mine')}
                </Link>
                <span className="hidden text-gray-600 md:inline">{user.email}</span>
                <button
                  onClick={logout}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="font-medium text-blue-600 hover:underline">
                  {t('nav.login')}
                </Link>
                <Link
                  to="/registro"
                  className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/autos/:id" element={<VehicleDetail />} />
        <Route path="/vendedores/:id" element={<SellerPage />} />
        <Route
          path="/vender"
          element={
            <RequireAuth>
              <Sell />
            </RequireAuth>
          }
        />
        <Route
          path="/mis-autos"
          element={
            <RequireAuth>
              <MyVehicles />
            </RequireAuth>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
      </Routes>
    </>
  )
}