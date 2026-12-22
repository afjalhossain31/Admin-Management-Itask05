import { useEffect, useState, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AppLogo from '../components/AppLogo';

function formatStatus(status) {
  if (status === 'ACTIVE') return 'Active';
  if (status === 'BLOCKED') return 'Blocked';
  return 'Unverified';
}

function getStatusBadgeClass(status) {
  if (status === 'ACTIVE') return 'text-success fw-medium';
  if (status === 'BLOCKED') return 'text-danger fw-medium';
  return 'text-warning-emphasis fw-medium';
}

function formatDateTime(value) {
  if (!value) return 'Never';
  const d = new Date(value);
  const datePart = d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = d.toTimeString().split(' ')[0];
  return `${datePart} ${timePart}`;
}

function getRelativeTime(value) {
  if (!value) return 'Never';
  const diffSec = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (diffSec < 60) return 'less than a minute ago';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 5) return `${diffWeek} week${diffWeek > 1 ? 's' : ''} ago`;
  const diffMonth = Math.floor(diffDay / 30);
  return `${diffMonth} month${diffMonth > 1 ? 's' : ''} ago`;
}

function getActivityBars(seedStr = '') {
  const bars = [];
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  for (let i = 0; i < 7; i++) {
    const val = Math.abs((hash * (i + 3) + i * 17) % 100);
    bars.push(Math.max(18, val));
  }
  return bars;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectAllRef = useRef(null);

  const [users, setUsers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'lastLoginAt', direction: 'desc' });
  const [statusMsg, setStatusMsg] = useState(location.state?.notice || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoveredUserId, setHoveredUserId] = useState(null);

  const currentUser = JSON.parse(
    localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
  );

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

  const filteredAndSortedUsers = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? users.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.status.toLowerCase().includes(q)
        )
      : users;

    return [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key] ?? '';
      let valB = b[key] ?? '';

      if (key === 'lastLoginAt') {
        valA = valA ? new Date(valA).getTime() : 0;
        valB = valB ? new Date(valB).getTime() : 0;
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [users, filterText, sortConfig]);

  const allSelected =
    filteredAndSortedUsers.length > 0 &&
    filteredAndSortedUsers.every((u) => selectedIds.includes(u.id));

  const someSelected =
    filteredAndSortedUsers.some((u) => selectedIds.includes(u.id)) && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <i className="bi bi-arrow-down-up ms-1 text-muted small opacity-50" />;
    return sortConfig.direction === 'asc' ? (
      <i className="bi bi-arrow-up ms-1 text-primary small" />
    ) : (
      <i className="bi bi-arrow-down ms-1 text-primary small" />
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAndSortedUsers.map((u) => u.id));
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
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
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
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom px-3 px-md-4 py-2">
        <span className="navbar-brand py-1">
          <AppLogo height={24} />
        </span>
        <div className="ms-auto d-flex align-items-center gap-3">
          {currentUser && (
            <span className="small text-secondary d-none d-sm-inline">
              {currentUser.name} ({currentUser.email})
            </span>
          )}
          <button onClick={handleLogout} className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-box-arrow-right me-1" />
            Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid py-4 px-3 px-md-4">
        {statusMsg && (
          <div className="alert alert-success alert-dismissible fade show py-2 small" role="alert">
            <i className="bi bi-check-circle-fill me-2" />
            {statusMsg}
            <button
              type="button"
              className="btn-close py-2"
              aria-label="Close"
              onClick={() => setStatusMsg('')}
            />
          </div>
        )}
        {errorMsg && (
          <div className="alert alert-danger alert-dismissible fade show py-2 small" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {errorMsg}
            <button
              type="button"
              className="btn-close py-2"
              aria-label="Close"
              onClick={() => setErrorMsg('')}
            />
          </div>
        )}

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
                aria-label="Unblock selected users"
                onClick={() => runAction(() => api.patch('/users/unblock', { ids: selectedIds }))}
              >
                <i className="bi bi-unlock-fill" />
              </button>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                disabled={selectedIds.length === 0}
                title="Delete selected users"
                aria-label="Delete selected users"
                onClick={() => runAction(() => api.delete('/users', { data: { ids: selectedIds } }))}
              >
                <i className="bi bi-trash-fill" />
              </button>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                title="Delete all unverified users"
                aria-label="Delete all unverified users"
                onClick={() => runAction(() => api.delete('/users/unverified'))}
              >
                <i className="bi bi-person-x-fill" />
              </button>
            </div>

            <div style={{ minWidth: '220px' }}>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Filter by name, email or status"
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
                      ref={selectAllRef}
                      type="checkbox"
                      className="form-check-input"
                      aria-label="Select all users"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th role="button" onClick={() => handleSort('name')} className="user-select-none">
                    Name {renderSortIcon('name')}
                  </th>
                  <th role="button" onClick={() => handleSort('email')} className="user-select-none">
                    Email {renderSortIcon('email')}
                  </th>
                  <th role="button" onClick={() => handleSort('status')} className="user-select-none">
                    Status {renderSortIcon('status')}
                  </th>
                  <th role="button" onClick={() => handleSort('lastLoginAt')} className="user-select-none">
                    Last seen {renderSortIcon('lastLoginAt')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      Loading users...
                    </td>
                  </tr>
                ) : filteredAndSortedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredAndSortedUsers.map((u) => {
                    const isBlocked = u.status === 'BLOCKED';
                    const bars = getActivityBars(u.id || u.email);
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
                        <td className={getStatusBadgeClass(u.status)}>
                          {formatStatus(u.status)}
                        </td>
                        <td>
                          <div
                            className="position-relative d-inline-block"
                            onMouseEnter={() => setHoveredUserId(u.id)}
                            onMouseLeave={() => setHoveredUserId(null)}
                          >
                            <span
                              className="small"
                              style={{ cursor: 'pointer' }}
                            >
                              {getRelativeTime(u.lastLoginAt)}
                            </span>

                            {/* Hover Tooltip */}
                            {hoveredUserId === u.id && u.lastLoginAt && (
                              <div
                                className="position-absolute bg-dark text-white px-2 py-1 rounded shadow-sm"
                                style={{
                                  top: '22px',
                                  left: '50%',
                                  transform: 'translateX(-50%)',
                                  fontSize: '11px',
                                  whiteSpace: 'nowrap',
                                  zIndex: 1000,
                                  pointerEvents: 'none',
                                }}
                              >
                                {formatDateTime(u.lastLoginAt)}
                              </div>
                            )}

                            {/* Mini Activity Bar Chart */}
                            <div
                              className="d-flex align-items-end gap-1 mt-1"
                              style={{
                                width: '96px',
                                height: '18px',
                                borderBottom: '1px solid #bfdbfe',
                                paddingBottom: '1px',
                              }}
                            >
                              {bars.map((height, i) => (
                                <div
                                  key={i}
                                  style={{
                                    flex: 1,
                                    height: `${height}%`,
                                    backgroundColor: '#93c5fd',
                                    borderRadius: '1px 1px 0 0',
                                  }}
                                />
                              ))}
                            </div>
                          </div>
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