import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AppLogo from '../components/AppLogo';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/', { state: { notice: res.data.message } });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 p-0">
      <div className="row g-0 min-vh-100">
        <div className="col-lg-6 d-flex flex-column justify-content-between p-4 p-md-5 bg-white">
          <div>
            <AppLogo height={28} />
          </div>

          <div className="mx-auto w-100" style={{ maxWidth: '380px' }}>
            <p className="text-muted mb-1 small">Create your account</p>
            <h2 className="fw-bold mb-4">Sign Up to The App</h2>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small text-muted">Full Name</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Alex Clare"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small text-muted">E-mail</label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  placeholder="test@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label small text-muted">Password</label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  placeholder="Any non-empty password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-100" disabled={loading}>
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>
          </div>

          <div className="text-center small text-muted">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>

        <div
          className="col-lg-6 d-none d-lg-block"
          style={{
            background:
              'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 35%, #6366f1 70%, #1e3a8a 100%)',
          }}
        />
      </div>
    </div>
  );
}