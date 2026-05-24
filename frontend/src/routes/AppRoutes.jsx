import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute/ProtectedRoute';
import DashboardLayout from '@/layouts/DashboardLayout';
import AuthLayout from '@/layouts/AuthLayout';
import Loader from '@/components/Loader/Loader';

// Lazy-loaded pages for code splitting
const LandingPage = lazy(() => import('@/pages/Landing/LandingPage'));
const LoginPage = lazy(() => import('@/pages/Login/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/Register/RegisterPage'));
const DashboardPage = lazy(() => import('@/pages/Dashboard/DashboardPage'));
const ResumePage = lazy(() => import('@/pages/Resume/ResumePage'));
const JobAnalysisPage = lazy(() => import('@/pages/JobAnalysis/JobAnalysisPage'));
const RoadmapPage = lazy(() => import('@/pages/Roadmap/RoadmapPage'));
const InterviewPage = lazy(() => import('@/pages/Interview/InterviewPage'));
const AnalyticsPage = lazy(() => import('@/pages/Analytics/AnalyticsPage'));
const SettingsPage = lazy(() => import('@/pages/Settings/SettingsPage'));

function PageLoader() {
  return <Loader fullScreen />;
}

/** AppRoutes — central route configuration with lazy loading */
export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected dashboard routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/job-analysis" element={<JobAnalysisPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
