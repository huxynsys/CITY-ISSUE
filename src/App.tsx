import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import ReportIssue from './pages/ReportIssue'
import Dashboard from './pages/Dashboard'
import ReportDetail from './pages/ReportDetail'
import MapPage from './pages/MapPage'
import Admin from './pages/Admin'
import AdminReport from './pages/AdminReport'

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
      </Route>
    </Routes>
  )
}
