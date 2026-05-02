import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Shell from './components/layout/Shell';
import Dashboard from './pages/Dashboard';
import NLPEngineerView from './pages/NLPEngineerView';
import SDLCPredictorView from './pages/SDLCPredictorView';
import UMLVisualizerView from './pages/UMLVisualizerView';
import IntegrationsView from './pages/IntegrationsView';
import ProcessAnalyzerView from './pages/ProcessAnalyzerView';
import RiskAssessmentView from './pages/RiskAssessmentView';
import EffortEstimatorView from './pages/EffortEstimatorView';
import SprintHealthView from './pages/SprintHealthView';
import TechDebtTrackerView from './pages/TechDebtTrackerView';
import MeetingIntelligenceView from './pages/MeetingIntelligenceView';
import TeamHealthView from './pages/TeamHealthView';
import BurnoutDetectorView from './pages/BurnoutDetectorView';
import SprintRetroView from './pages/SprintRetroView';
import StakeholderReportView from './pages/StakeholderReportView';
import NotificationSettingsView from './pages/NotificationSettingsView';
import NotificationCenterView from './pages/NotificationCenterView';
import AIAssistantWidget from './components/ai/AIAssistantWidget';
import ComplianceAuditView from './pages/ComplianceAuditView';
import LoginView from './pages/LoginView';
import { AuthProvider, useAuth } from './context/AuthContext';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginView />} />
          
          <Route path="/" element={<ProtectedRoute><Shell /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="nlp" element={<NLPEngineerView />} />
            <Route path="sdlc" element={<SDLCPredictorView />} />
            <Route path="uml" element={<UMLVisualizerView />} />
            <Route path="integrations" element={<IntegrationsView />} />
            <Route path="process" element={<ProcessAnalyzerView />} />
            <Route path="risks" element={<RiskAssessmentView />} />
            <Route path="estimations" element={<EffortEstimatorView />} />
            <Route path="sprints" element={<SprintHealthView />} />
            <Route path="debt" element={<TechDebtTrackerView />} />
            <Route path="meetings" element={<MeetingIntelligenceView />} />
            <Route path="team-health" element={<TeamHealthView />} />
            <Route path="burnout" element={<BurnoutDetectorView />} />
            <Route path="retro" element={<SprintRetroView />} />
            <Route path="reports" element={<StakeholderReportView />} />
            <Route path="compliance" element={<ComplianceAuditView />} />
            <Route path="notifications/settings" element={<NotificationSettingsView />} />
            <Route path="notifications/inbox" element={<NotificationCenterView />} />
          </Route>
        </Routes>
        <AIAssistantWidget />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
