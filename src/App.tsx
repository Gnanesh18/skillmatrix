
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Chatbot } from './pages/Chatbot';
import { Quiz } from './pages/Quiz';
import { AptitudeDashboard } from './pages/AptitudeDashboard';
import { AptitudeQuiz } from './pages/AptitudeQuiz';
import { Strengths } from './pages/Strengths';
import { Roadmap } from './pages/Roadmap';
import { Progress } from './pages/Progress';
import { Settings } from './pages/Settings';

function App() {

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login/Register Route */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Main App Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<Chatbot />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/roadmaps" element={<Roadmap />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/aptitude" element={<AptitudeDashboard />} />
            <Route path="/aptitude-quiz" element={<AptitudeQuiz />} />
            <Route path="/strengths" element={<Strengths />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
