import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import Layout from '@/components/layout/Layout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import UploadPage from '@/pages/UploadPage';
import RegulationLibraryPage from '@/pages/RegulationLibraryPage';
import ComplianceWorkflowPage from '@/pages/ComplianceWorkflowPage';
import DigitalTwinPage from '@/pages/DigitalTwinPage';
import ComparisonPage from '@/pages/ComparisonPage';
import PolicySimulatorPage from '@/pages/PolicySimulatorPage';
import SopGeneratorPage from '@/pages/SopGeneratorPage';
import KnowledgeGraphPage from '@/pages/KnowledgeGraphPage';
import AIAssistantPage from '@/pages/AIAssistantPage';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import MissionControlPage from '@/pages/MissionControlPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const token = localStorage.getItem('token');

  if (!isAuthenticated && !token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  const initialize = useAuthStore((s) => s.initialize);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _theme = useThemeStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="mission-control" element={<MissionControlPage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="regulations" element={<RegulationLibraryPage />} />
          <Route path="compliance" element={<ComplianceWorkflowPage />} />
          <Route path="digital-twin" element={<DigitalTwinPage />} />
          <Route path="comparison" element={<ComparisonPage />} />
          <Route path="policy-simulator" element={<PolicySimulatorPage />} />
          <Route path="sop-generator" element={<SopGeneratorPage />} />
          <Route path="knowledge-graph" element={<KnowledgeGraphPage />} />
          <Route path="assistant" element={<AIAssistantPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
