import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { NotificationProvider } from './contexts/NotificationContext'
import { ConfirmDialogProvider } from './contexts/ConfirmDialogContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import UserCreate from './pages/UserCreate'
import UserEdit from './pages/UserEdit'
import Stations from './pages/Stations'
import StationEdit from './pages/StationEdit'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import StationPage from './pages/StationPage'
import RouteManagement from './pages/RouteManagement'
import BarcodeLayoutEditor from './pages/BarcodeLayoutEditor'
import './i18n'

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <ConfirmDialogProvider>
              <Routes>
                <Route path="/login" element={<Login />} />

                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/users"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <Users />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/users/create"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <UserCreate />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/users/:id/edit"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <UserEdit />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/stations"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Stations />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/stations/create"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <StationEdit />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/stations/:id/edit"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <StationEdit />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Profile />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/station/:id"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <StationPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/routes"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <RouteManagement />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/station/:id/layout"
                  element={
                    <ProtectedRoute requirePrivilege={true}>
                      <Layout>
                        <BarcodeLayoutEditor />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ConfirmDialogProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
