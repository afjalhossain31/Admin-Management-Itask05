import { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AppLogo from '../components/AppLogo';

function formatStatus(status) {
  if (status === 'ACTIVE') return 'Active';
  if (status === 'BLOCKED') return 'Blocked';
  return 'Unverified';
}

function formatDateTime(value) {
  if (!value) return 'Never';
  return new Date(value).toLocaleString();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [users, setUsers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [statusMsg, setStatusMsg] = useState(location.state?.notice || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data.users);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to fetch users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.status.toLowerCase().includes(q)
    );
  }, [users, filterText]);

  const allSelected =
    filteredUsers.length > 0 && filteredUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredUsers.map((u) => u.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const runAction = async (actionFn) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await actionFn();
      if (res.data.selfAffected) {
        handleLogout();
        return;
      }
      setStatusMsg(res.data.message);
      setSelectedIds([]);
      await fetchUsers();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Operation failed.');
    }
  };

  return (
    <div className="min-vh-100 bg-light">
      {/* Header Navbar */}
      <nav className="navbar navbar-expand-lg navbar-white bg-white border-bottom px-3 px-md-4">
        <span className="navbar-brand py-1">
          <AppLogo height={24} />
        </span>
        <div className="ms-auto d-flex align-items-center gap-3">
          {currentUser && (
            <span className="small text-muted d-none sm-inline">
              {currentUser.name} ({currentUser.email})
            </span>
          )}
          <button onClick={handleLogout} className="btn btn-outline-secondary btn-sm">
            Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid py-4 px-3 px-md-4">
        {statusMsg && <div className="alert alert-success py-2 small">{statusMsg}</div>}
        {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

        <div className="card border shadow-sm">
          {/* Toolbar */}
          <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
            <div className="btn-toolbar gap-2" role="toolbar" aria-label="User actions toolbar">
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                disabled={selectedIds.length === 0}
                title="Block selected users"
                onClick={() => runAction(() => api.patch('/users/block', { ids: selectedIds }))}
              >
                <i className="bi bi-lock-fill me-1" /> Block
              </button>

              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                disabled={selectedIds.length === 0}
                title="Unblock selected users"
                onClick={() => runAction(() => api.patch('/users/unblock', { ids: selectedIds }))}
              >
                <i className="bi bi-unlock-fill" />
              </button>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                disabled={selectedIds.length === 0}
                title="Delete selected users"
                onClick={() => runAction(() => api.delete('/users', { data: { ids: selectedIds } }))}
              >
                <i className="bi bi-trash-fill" />
              </button>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                title="Delete all unverified users"
                onClick={() => runAction(() => api.delete('/users/unverified'))}
              >
                <i className="bi bi-person-x-fill" />
              </button>
            </div>

            <div style={{ minWidth: '220px' }}>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Filter"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />
            </div>
          </div>

          {/* Data Table */}
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '44px' }} className="text-center">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      aria-label="Select all users"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isBlocked = u.status === 'BLOCKED';
                    return (
                      <tr key={u.id} className={isBlocked ? 'text-muted' : ''}>
                        <td className="text-center">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            aria-label={`Select ${u.email}`}
                            checked={selectedIds.includes(u.id)}
                            onChange={() => toggleSelectOne(u.id)}
                          />
                        </td>
                        <td className={isBlocked ? 'text-decoration-line-through' : 'fw-semibold'}>
                          {u.name}
                        </td>
                        <td>{u.email}</td>
                        <td>{formatStatus(u.status)}</td>
                        <td title={formatDateTime(u.lastLoginAt)}>
                          {formatDateTime(u.lastLoginAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}