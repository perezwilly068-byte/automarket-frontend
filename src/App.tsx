import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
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
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <div className="flex-1">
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
      </div>

      <Footer />
    </div>
  )
}