import { Link, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from './auth/AuthContext'
import MessagesLink from './components/MessagesLink'
import RequireAdmin from './components/RequireAdmin'
import RequireAuth from './components/RequireAuth'
import AdminReports from './pages/AdminReports'
import AdminUsers from './pages/AdminUsers'
import ConversationPage from './pages/ConversationPage'
import Home from './pages/Home'
import Login from './pages/Login'
import Messages from './pages/Messages'
import MyProfile from './pages/MyProfile'
import MyVehicles from './pages/MyVehicles'
import Register from './pages/Register'
import SafePlaces from './pages/SafePlaces'
import SavedPage from './pages/SavedPage'
import SellerPage from './pages/SellerPage'
import VehicleDetail from './pages/VehicleDetail'
import VehicleEditor from './pages/VehicleEditor'

export default function App() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()

  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4">
          <Link to="/" className="text-xl font-bold text-blue-600">
            {t('app.name')}
          </Link>

          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link to="/vender" className="font-medium text-blue-600 hover:underline">
              {t('nav.sell')}
            </Link>
            {user ? (
              <>
                <MessagesLink />
                <Link to="/guardados" className="font-medium text-blue-600 hover:underline">
                  {t('nav.saved')}
                </Link>
                <Link to="/mis-autos" className="font-medium text-blue-600 hover:underline">
                  {t('nav.mine')}
                </Link>
                <Link to="/perfil" className="font-medium text-blue-600 hover:underline">
                  {t('nav.profile')}
                </Link>
                {user.role === 'ADMIN' && (
                  <>
                    <Link to="/admin/reportes" className="font-medium text-blue-600 hover:underline">
                      {t('nav.adminReports')}
                    </Link>
                    <Link to="/admin/usuarios" className="font-medium text-blue-600 hover:underline">
                      {t('nav.adminUsers')}
                    </Link>
                  </>
                )}
                <span className="hidden text-gray-600 lg:inline">{user.email}</span>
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
        <Route path="/lugares-seguros" element={<SafePlaces />} />
        <Route
          path="/admin/reportes"
          element={
            <RequireAdmin>
              <AdminReports />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/usuarios"
          element={
            <RequireAdmin>
              <AdminUsers />
            </RequireAdmin>
          }
        />
        <Route
          path="/mensajes"
          element={
            <RequireAuth>
              <Messages />
            </RequireAuth>
          }
        />
        <Route
          path="/mensajes/:id"
          element={
            <RequireAuth>
              <ConversationPage />
            </RequireAuth>
          }
        />
        <Route
          path="/guardados"
          element={
            <RequireAuth>
              <SavedPage />
            </RequireAuth>
          }
        />
        <Route
          path="/vender"
          element={
            <RequireAuth>
              <VehicleEditor />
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
        <Route
          path="/mis-autos/:id/editar"
          element={
            <RequireAuth>
              <VehicleEditor />
            </RequireAuth>
          }
        />
        <Route
          path="/perfil"
          element={
            <RequireAuth>
              <MyProfile />
            </RequireAuth>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
      </Routes>
    </>
  )
}