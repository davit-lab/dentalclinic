import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/src/components/Navbar';
import Footer from '@/src/components/Footer';
import Home from '@/src/pages/Home';
import About from '@/src/pages/About';
import Services from '@/src/pages/Services';
import Dentists from '@/src/pages/Dentists';
import Pricing from '@/src/pages/Pricing';
import Contact from '@/src/pages/Contact';
import Careers from '@/src/pages/Careers';
import ServiceDetail from '@/src/pages/ServiceDetail';
import DentistDetail from '@/src/pages/DentistDetail';
import JobDetail from '@/src/pages/JobDetail';
import Login from '@/src/pages/Login';
import Register from '@/src/pages/Register';
import Dashboard from '@/src/pages/Dashboard';
import MedicDashboard from '@/src/pages/MedicDashboard';
import AdminDashboard from '@/src/pages/AdminDashboard';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { LanguageProvider } from '@/src/context/LanguageContext';
import { useSiteInfo } from '@/src/hooks/useSiteInfo';
import { Navigate } from 'react-router-dom';

function DashboardRedirect() {
  const { profile, loading } = useAuth();
  
  if (loading) return null;
  if (!profile) return <Navigate to="/login" />;
  
  if (profile.role === 'medic') return <Navigate to="/medic-dashboard" />;
  if (profile.role === 'admin') return <Navigate to="/admin" />;
  
  return <Dashboard />;
}

function DynamicStyles() {
  const { siteInfo } = useSiteInfo();
  
  return (
    <style>
      {`
        :root {
          --brand-primary: ${siteInfo.primaryColor || '#00D1FF'};
          --font-family: "${siteInfo.fontFamily || 'Inter'}", sans-serif;
        }
        body {
          font-family: var(--font-family);
        }
        .text-brand-primary { color: var(--brand-primary); }
        .bg-brand-primary { background-color: var(--brand-primary); }
        .border-brand-primary { border-color: var(--brand-primary); }
        .focus\\:ring-brand-primary:focus { --tw-ring-color: var(--brand-primary); }
        .hover\\:text-brand-primary:hover { color: var(--brand-primary); }
        .hover\\:bg-brand-primary:hover { background-color: var(--brand-primary); }
      `}
    </style>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Toaster position="top-right" />
        <DynamicStyles />
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <div className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/dentists" element={<Dentists />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/services/:id" element={<ServiceDetail />} />
                <Route path="/dentists/:id" element={<DentistDetail />} />
                <Route path="/careers/:id" element={<JobDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<DashboardRedirect />} />
                <Route path="/medic-dashboard" element={<MedicDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}
