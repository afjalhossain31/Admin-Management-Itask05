import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import AppLogo from '../components/AppLogo';

export default function Login() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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
                    <div>
                        <AppLogo height={28} />
                    </div>

                    <div className="mx-auto w-100" style={{ maxWidth: '380px' }}>
                        <p className="text-muted mb-1 small">Start your journey</p>
                        <h2 className="fw-bold mb-4">Sign In to The App</h2>

                        {message && <div className="alert alert-success py-2 small">{message}</div>}
                        {error && <div className="alert alert-danger py-2 small">{error}</div>}

                        <form onSubmit={handleSubmit}>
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

                            <div className="mb-3">
                                <label className="form-label small text-muted">Password</label>
                                <input
                                    type="password"
                                    className="form-control form-control-lg"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-check mb-4">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="rememberMe"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <label className="form-check-label small text-muted" htmlFor="rememberMe">
                                    Remember me
                                </label>
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={loading}>
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                    </div>

                    <div className="text-center small text-muted">
                        Don&apos;t have an account? <Link to="/register">Sign up</Link>
                    </div>
                </div>

                {/* Right Geometric Panel */}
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