import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import TeamIntro from './pages/TeamIntro';
import ProductionIndicators from './pages/ProductionIndicators';
import DailyTracking from './pages/DailyTracking';
import KeySituations from './pages/KeySituations';
import Register from './pages/Register';
import Forum from './pages/Forum';
import ForumPost from './pages/ForumPost';
import HeavyOilVision from './pages/HeavyOilVision';
import ProductionAnalysis from './pages/ProductionAnalysis';
import NewsDetail from './pages/NewsDetail';
import { useAuth } from './context/AuthContext';
import AdminPanel from './pages/AdminPanel';

const App: React.FC = () => {
  const { user } = useAuth();

  const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'admin') return <Navigate to="/home" replace />;
    return children;
  };

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/team" element={<TeamIntro />} />
          <Route path="/production" element={<ProductionIndicators />} />
          <Route path="/daily" element={<DailyTracking />} />
          <Route path="/situations" element={<KeySituations />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/forum/:id" element={<ForumPost />} />
          <Route path="/production-analysis" element={<ProductionAnalysis />} />
          <Route path="/heavy-oil-vision" element={<HeavyOilVision />} />
          <Route path="/news/:id" element={<NewsDetail />} />
          <Route path="/login" element={<Register />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
          <Route path="/logout" element={<Navigate to="/login" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
