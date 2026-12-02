import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { MainLayout } from './layouts/MainLayout'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AuthPage } from './pages/AuthPage'
import { CampaignDetailPage } from './pages/CampaignDetailPage'
import { CampaignListPage } from './pages/CampaignListPage'
import { CreateCampaignPage } from './pages/CreateCampaignPage'
import { CreateReportPage } from './pages/CreateReportPage'
import { HomePage } from './pages/HomePage'
import { MapPage } from './pages/MapPage'
import { ProfilePage } from './pages/ProfilePage'
import { ReportDetailPage } from './pages/ReportDetailPage'
import { AdminRoute, GuestOnlyRoute, ProtectedRoute } from './routes/RouteGuards'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public (Guest, User, Admin) */}
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/reports/:id" element={<ReportDetailPage />} />
              <Route path="/campaigns" element={<CampaignListPage />} />
              <Route path="/campaigns/:id" element={<CampaignDetailPage />} />

              {/* Guest Only */}
              <Route element={<GuestOnlyRoute />}>
                <Route path="/auth" element={<AuthPage />} />
              </Route>

              {/* Protected (User & Admin) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/reports/new" element={<CreateReportPage />} />
                <Route path="/campaigns/new" element={<CreateCampaignPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              {/* Admin Only */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
