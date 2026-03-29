import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext.jsx'
import AuthSessionBridge from './components/AuthSessionBridge.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import AppShell from './components/AppShell.jsx'
import LoginPage from './pages/LoginPage.jsx'
import TicketListPage from './pages/TicketListPage.jsx'
import TicketDetailPage from './pages/TicketDetailPage.jsx'
import NewTicketPage from './pages/NewTicketPage.jsx'
import AdminUsersPage from './pages/AdminUsersPage.jsx'
import RequireItSupport from './components/RequireItSupport.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthSessionBridge />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route index element={<TicketListPage />} />
            <Route path="tickets/new" element={<NewTicketPage />} />
            <Route path="tickets/:ticketId" element={<TicketDetailPage />} />
            <Route
              path="admin/users"
              element={
                <RequireItSupport>
                  <AdminUsersPage />
                </RequireItSupport>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
