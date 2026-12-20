import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import TestsIndex from './pages/TestsIndex.jsx';
import PackagesIndex from './pages/PackagesIndex.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Patients from './pages/Patients.jsx';
import PatientDetail from './pages/PatientDetail.jsx';
import Orders from './pages/Orders.jsx';
import OrderNew from './pages/OrderNew.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import ResultsEntry from './pages/ResultsEntry.jsx';
import Samples from './pages/Samples.jsx';
import Reports from './pages/Reports.jsx';
import ReportView from './pages/ReportView.jsx';
import Billing from './pages/Billing.jsx';
import Catalog from './pages/Catalog.jsx';
import OwnerLogin from './pages/OwnerLogin.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import OwnerAccounts from './pages/OwnerAccounts.jsx';
import OwnerAccountDetail from './pages/OwnerAccountDetail.jsx';
import PortalLogin from './pages/PortalLogin.jsx';
import PortalHome from './pages/PortalHome.jsx';
import PortalReport from './pages/PortalReport.jsx';
import PortalReportPrint from './pages/PortalReportPrint.jsx';
import TestDetail from './pages/TestDetail.jsx';
import PackageDetail from './pages/PackageDetail.jsx';
import Booking from './pages/Booking.jsx';
import About from './pages/About.jsx';

// Two layers share one code base: the public website (Landing) and the
// authenticated laboratory system (Layout and the app routes below).
export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="boot">Loading…</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing signedIn={false} />} />
        <Route path="/welcome" element={<Landing signedIn={false} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tests" element={<TestsIndex />} />
        <Route path="/tests/:code" element={<TestDetail />} />
        <Route path="/packages" element={<PackagesIndex />} />
        <Route path="/packages/:slug" element={<PackageDetail />} />
        <Route path="/book" element={<Booking />} />
        <Route path="/about" element={<About />} />
        <Route path="/owner" element={<OwnerLogin />} />
        <Route path="/portal/login" element={<PortalLogin />} />
        <Route path="/portal" element={<PortalHome />} />
        <Route path="/portal/orders/:id" element={<PortalReport />} />
        <Route path="/portal/orders/:id/print" element={<PortalReportPrint />} />
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/accounts" element={<OwnerAccounts />} />
        <Route path="/owner/accounts/:id" element={<OwnerAccountDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Patients get their own area: their visits and their released results only.
  if (user.role === 'patient') {
    return (
      <Routes>
        <Route path="/portal" element={<PortalHome />} />
        <Route path="/portal/orders/:id" element={<PortalReport />} />
        <Route path="/portal/orders/:id/print" element={<PortalReportPrint />} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Routes>
    );
  }

  // The owner area is a separate layer: its own sign-in and its own pages.
  if (user.role === 'owner') {
    return (
      <Routes>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/accounts" element={<OwnerAccounts />} />
        <Route path="/owner/accounts/:id" element={<OwnerAccountDetail />} />
        <Route path="*" element={<Navigate to="/owner/accounts" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/welcome" element={<Landing signedIn />} />
      <Route path="/tests/:code" element={<TestDetail />} />
      <Route path="/reports/:id" element={<ReportView />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/:id" element={<PatientDetail />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/new" element={<OrderNew />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/orders/:id/results" element={<ResultsEntry />} />
        <Route path="/samples" element={<Samples />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
