import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { ProtectedRoute } from '../components/common/ProtectedRoute.jsx';
import { LoginPage } from '../pages/Auth/LoginPage.jsx';
import { RegisterPage } from '../pages/Auth/RegisterPage.jsx';
import { DashboardPage } from '../pages/Dashboard/DashboardPage.jsx';
import { JobsListPage } from '../pages/Jobs/JobsListPage.jsx';
import { CreateJobPage } from '../pages/Jobs/CreateJobPage.jsx';
import { JobDetailsPage } from '../pages/Jobs/JobDetailsPage.jsx';
import { EditJobPage } from '../pages/Jobs/EditJobPage.jsx';
import { CandidatesPage } from '../pages/Candidates/CandidatesPage.jsx';
import { CandidateProfilePage } from '../pages/Candidates/CandidateProfilePage.jsx';
import { CandidateComparisonPage } from '../pages/Candidates/CandidateComparisonPage.jsx';
import { ScreeningPage } from '../pages/Screening/ScreeningPage.jsx';
import { CandidateDetailsPage } from '../pages/Screening/CandidateDetailsPage.jsx';
import { GeneratorPage } from '../pages/Generator/GeneratorPage.jsx';
import { SettingsPage } from '../pages/Settings/SettingsPage.jsx';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/jobs" element={<JobsListPage />} />
            <Route path="/jobs/new" element={<CreateJobPage />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />
            <Route path="/jobs/:id/edit" element={<EditJobPage />} />
            <Route path="/candidates" element={<CandidatesPage />} />
            <Route
              path="/candidates/compare"
              element={<CandidateComparisonPage />}
            />
            <Route path="/candidates/:id" element={<CandidateProfilePage />} />
            <Route path="/screening" element={<ScreeningPage />} />
            <Route
              path="/screening/candidate/:candidateId"
              element={<CandidateDetailsPage />}
            />
            <Route path="/generator" element={<GeneratorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
