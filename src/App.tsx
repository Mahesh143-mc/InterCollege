import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing from './pages/auth/Landing';
import Login from './pages/auth/Login';
import Sidebar from './components/layout/Sidebar';
import StudentDashboard from './pages/student/StudentDashboard';
import AddStudents from './pages/college/AddStudents';
import ManageEvents from './pages/admin/ManageEvents';
import AdminDashboard from './pages/admin/AdminDashboard';
import FinalResult from './pages/admin/FinalResult';
import Certificates from './pages/admin/Certificates';
import ManageUsers from './pages/admin/ManageUsers';
import EnterScore from './pages/judge/EnterScore';
import { Menu } from 'lucide-react';

const ProtectedLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (isLoading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center lg:hidden">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-600">
            <Menu size={24} />
          </button>
          <h1 className="ml-4 text-lg font-bold text-slate-900">ICM System</h1>
        </header>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const DashboardRouter = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;

  switch (user.role) {
    case 'student': return <StudentDashboard />;
    case 'college': return <AddStudents />;
    case 'judge': return <EnterScore />;
    case 'admin':
    case 'manager':
      return <AdminDashboard />;
    default:
      return <div className="p-8">Dashboard for {user.role} (Implementation in progress)</div>;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes with Sidebar */}
          <Route path="/dashboard/*" element={
            <ProtectedLayout>
              <Routes>
                <Route path="/" element={<DashboardRouter />} />
                <Route path="/events" element={<ManageEvents />} />
                <Route path="/results" element={<FinalResult />} />
                <Route path="/certificates" element={<Certificates />} />
                <Route path="/students" element={<ManageUsers roleFilter="student" />} />
                <Route path="/judges" element={<ManageUsers roleFilter="judge" />} />
                <Route path="/managers" element={<ManageUsers roleFilter="manager" />} />
                <Route path="/colleges" element={<ManageUsers roleFilter="college" />} />
                <Route path="/enter-score" element={<EnterScore />} />
                <Route path="/add-students" element={<AddStudents />} />
                <Route path="/my-events" element={<div className="p-8">My Events</div>} />
                <Route path="/my-scores" element={<div className="p-8">My Scores</div>} />
                <Route path="/my-certificates" element={<div className="p-8">My Certificates</div>} />
              </Routes>
            </ProtectedLayout>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
