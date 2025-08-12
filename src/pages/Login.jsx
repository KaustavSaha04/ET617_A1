import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { logEvent } from '../utils/clickLogger';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { setCurrentUser } = useAuth();

  // Log page_view on mount (user is anonymous here)
  useEffect(() => {
    logEvent('anonymous', 'page_view', { page: 'login', path: window.location.pathname });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Log login attempt start
    logEvent('anonymous', 'login_attempt', { email, status: 'started' });

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setCurrentUser(userCredential.user);

      // Log login success
      logEvent(userCredential.user.uid, 'login_attempt', { email, status: 'success' });

      navigate('/dashboard');
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.');
      setLoading(false);

      // Log login failure
      logEvent('anonymous', 'login_attempt', { email, status: 'failure', error: err?.message });
    }
  };

  const handleSignupClick = () => {
    logEvent('anonymous', 'link_click', { target: '/register', label: 'Sign up here' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

        {error && (
          <div className="mb-4 text-sm text-red-300 bg-red-900/20 p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
          <button
            type="submit"
            className={
              'w-full bg-primary text-white px-4 py-2 rounded-lg shadow-md transition ' +
              (loading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-indigo-700')
            }
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-sm text-center">
          Don’t have an account?{' '}
          <Link
            to="/register"
            className="text-secondary underline"
            onClick={handleSignupClick}
          >
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
