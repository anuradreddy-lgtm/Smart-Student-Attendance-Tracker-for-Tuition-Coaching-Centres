import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import { LogOut, User as UserIcon } from 'lucide-react';

// Placeholders for Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import TeacherDashboard from './pages/teacher/Dashboard';
import StudentDashboard from './pages/student/Dashboard';

function App() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Protected Route Wrapper
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to={`/${user.role}-dashboard`} replace />;
    }
    return (
      <div className="flex-col h-screen">
        <header className="glass-panel" style={{ borderRadius: 0, padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="text-xl font-bold text-accent flex items-center gap-2">
            Smart Attendance
          </h1>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 badge badge-success">
              <UserIcon size={16} /> {user.username} ({user.role})
            </span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>
        <main className="container p-6 animate-fade-in" style={{ flexGrow: 1, overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? `/${user.role}-dashboard` : '/login'} replace />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}-dashboard`} replace /> : <Login />} />
      
      <Route 
        path="/admin-dashboard" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/teacher-dashboard" 
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherDashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/student-dashboard" 
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

export default App;
