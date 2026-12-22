import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import AppLogo from '../components/AppLogo';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const verified = searchParams.get('verified');
    if (verified === 'success') setMessage('Email verified successfully! Your status is now Active.');
    if (verified === 'invalid') setError('Invalid or already used verification link.');
    if (verified === 'error') setError('Could not verify email. Please try again.');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });

      const storage = rememberMe ? localStorage : sessionStorage;
      const otherStorage = rememberMe ? sessionStorage : localStorage;

      otherStorage.removeItem('token');
      otherStorage.removeItem('user');

      storage.setItem('token', res.data.token);
      storage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 p-0">
      <div className="row g-0 min-vh-100">
        {/* Left Form Side */}
        <div className="col-lg-6 d-flex flex-column justify-content-between p-4 p-md-5 bg-white">
          <div className="px-md-2">
            <AppLogo height={28} />
          </div>

          <div className="mx-auto w-100 py-5" style={{ maxWidth: '380px' }}>
            <p className="text-secondary mb-1 small fw-medium">Start your journey</p>
            <h2 className="fw-bold mb-4 text-dark" style={{ letterSpacing: '-0.02em' }}>
              Sign In to The App
            </h2>

            {message && (
              <div className="alert alert-success py-2 small rounded-3 border-0 shadow-sm">
                <i className="bi bi-check-circle-fill me-2" />
                {message}
              </div>
            )}
            {error && (
              <div className="alert alert-danger py-2 small rounded-3 border-0 shadow-sm">
                <i className="bi bi-exclamation-triangle-fill me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-medium text-secondary">E-mail</label>
                <div className="input-group">
                  <input
                    type="email"
                    className="form-control form-control-lg fs-6 border-end-0 bg-light"
                    placeholder="test@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <span className="input-group-text bg-light border-start-0 text-secondary">
                    <i className="bi bi-envelope" />
                  </span>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-medium text-secondary">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control form-control-lg fs-6 border-end-0 bg-light"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="input-group-text bg-light border-start-0 text-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                </div>
              </div>

              <div className="form-check mb-4">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="form-check-label small text-secondary" htmlFor="rememberMe">
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100 fs-6 fw-semibold rounded-3 shadow-sm"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>

          <div className="text-center small text-secondary">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-primary fw-semibold text-decoration-none">
              Sign up
            </Link>
          </div>
        </div>

        {/* Right Geometric Panel */}
        <div
          className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center p-5 position-relative overflow-hidden"
          style={{
            backgroundColor: '#1e3a8a',
            backgroundImage: `
              linear-gradient(135deg, rgba(37, 99, 235, 0.85) 0%, rgba(30, 58, 138, 0.95) 100%),
              repeating-linear-gradient(60deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 48px),
              repeating-linear-gradient(-60deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 48px)
            `,
          }}
        >
          <div className="text-white position-relative" style={{ maxWidth: '420px' }}>
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 small fw-medium"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.14)' }}
            >
              <i className="bi bi-shield-check" />
              <span>Secure User Management</span>
            </div>
            <h1 className="fw-bold mb-3" style={{ letterSpacing: '-0.02em' }}>
              Manage your users in one clean workspace.
            </h1>
            <p className="mb-0 opacity-75">
              Fast authentication, instant email verification, and straightforward bulk controls built for everyday administration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}