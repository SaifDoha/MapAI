import { Routes, Route } from 'react-router-dom'
import './App.css'
import { AuthProvider }         from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import HomePage          from './Components/Acceuil/HomePage'
import ExplorerPage      from './Components/Acceuil/Explorer/ExplorerPage'
import LoginPage         from './Pages/LoginPage'
import RegisterPage      from './Pages/RegisterPage'
import ForgotPwd         from './Pages/ForgotPwd'
import VerificationCode  from './Pages/VerificationCode'
import ResetPassword     from './Pages/ResetPassword'
import FavoritesPage     from './Components/Acceuil/FavoritesPage'
import SoumettreTool     from './Pages/SoumettreTool'
import NotFoundPage      from './Pages/NotFoundPage'
import ChatWidget        from './Components/ChatWidget'
import HelpPage          from './Components/HelpPage'
import ToolPage          from './Components/ToolPage/ToolPage'
import AdminGuard        from './Components/admin/AdminGuard'
import AdminLayout       from './Components/admin/AdminLayout'
import Dashboard         from './Components/admin/Dashboard'
import Tools             from './Components/admin/Tools'
import Users             from './Components/admin/Users'
import Categories        from './Components/admin/Categories'
import Comments          from './Components/admin/Comments'
import Suggestions       from './Components/admin/Suggestions'
import HelpTickets       from './Components/admin/HelpTickets'
import AdminNotifications from './Pages/admin/AdminNotifications'
import SubmissionReview   from './Pages/admin/SubmissionReview'
import UserNotificationsPage from './Pages/UserNotificationsPage'

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Routes>
          <Route path="/"              element={<HomePage />} />
          <Route path="/explorer"      element={<ExplorerPage />} />
          <Route path="/explorer/:nom" element={<ExplorerPage />} />
          <Route path="/tool/:id"      element={<ToolPage />} />
          <Route path="/favorites"     element={<FavoritesPage />} />
          <Route path="/submit"        element={<SoumettreTool />} />
          <Route path="/login"         element={<LoginPage />} />
          <Route path="/register"      element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPwd />} />
          <Route path="/verification-code" element={<VerificationCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/Aide"          element={<HelpPage />} />
          <Route path="/Aide/mes-tickets" element={<HelpPage />} />
          <Route path="/notifications" element={<UserNotificationsPage />} />

          {/* Routes admin */}
          <Route path="/admin" element={<AdminGuard />}>
            <Route element={<AdminLayout />}>
              <Route index              element={<Dashboard />} />
              <Route path="tools"       element={<Tools />} />
              <Route path="suggestions" element={<Suggestions />} />
              <Route path="users"       element={<Users />} />
              <Route path="categories"  element={<Categories />} />
              <Route path="comments"      element={<Comments />} />
              <Route path="help"          element={<HelpTickets />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="submission/:id" element={<SubmissionReview />} />
            </Route>
          </Route>

          <Route path="*"              element={<NotFoundPage />} />
        </Routes>
        <ChatWidget />
      </NotificationProvider>
    </AuthProvider>
  )
}