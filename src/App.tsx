import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import NotFound from './pages/NotFound'

// Every page except the landing page loads on demand, so the map library (Leaflet)
// is only downloaded when a visitor opens a page that needs it.
const ReportIssue = lazy(() => import('./pages/ReportIssue'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const ReportDetail = lazy(() => import('./pages/ReportDetail'))
const MapPage = lazy(() => import('./pages/MapPage'))
const About = lazy(() => import('./pages/About'))
const SignIn = lazy(() => import('./pages/SignIn'))
const SignUp = lazy(() => import('./pages/SignUp'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminReport = lazy(() => import('./pages/AdminReport'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports/:id" element={<ReportDetail />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/reports/:id" element={<AdminReport />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
