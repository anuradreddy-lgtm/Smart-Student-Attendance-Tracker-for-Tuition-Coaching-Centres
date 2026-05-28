import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserCircle2, Lock, LogIn } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);
    
    if (result.success) {
      navigate(`/${result.role}-dashboard`);
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    setUsername(role);
    setPassword('password');
  };

  return (
    <div className="flex items-center justify-center h-screen w-full">
      <div className="glass-panel p-8 animate-slide-up" style={{ width: '100%', maxWidth: '420px' }}>
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4 text-accent">
            <UserCircle2 size={64} />
          </div>
          <h2 className="text-2xl font-bold">Welcome Back</h2>
          <p className="text-secondary">Smart Attendance Tracker</p>
        </div>

        {error && (
          <div className="badge badge-danger w-full mb-4 justify-center" style={{ padding: '0.75rem', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="flex items-center">
              <UserCircle2 className="text-secondary" style={{ position: 'absolute', marginLeft: '12px' }} size={20} />
              <input
                type="text"
                className="form-input w-full"
                style={{ paddingLeft: '2.5rem' }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
              />
            </div>
          </div>

          <div className="form-group mb-6">
            <label className="form-label">Password</label>
            <div className="flex items-center">
              <Lock className="text-secondary" style={{ position: 'absolute', marginLeft: '12px' }} size={20} />
              <input
                type="password"
                className="form-input w-full"
                style={{ paddingLeft: '2.5rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? <span className="spinner"></span> : (
              <>
                <LogIn size={20} /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t" style={{ borderColor: 'var(--border-color)', paddingTop: '1.5rem' }}>
          <p className="text-secondary text-sm mb-4">Demo Accounts (password: password)</p>
          <div className="flex gap-2 justify-center">
            <button onClick={() => handleDemoLogin('admin')} className="btn btn-outline" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>Admin</button>
            <button onClick={() => handleDemoLogin('teacher')} className="btn btn-outline" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>Teacher</button>
            <button onClick={() => handleDemoLogin('student')} className="btn btn-outline" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>Student</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
