import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Bug, LayoutDashboard, ListFilter, Plus, Search,
  RefreshCw, Eye, Pencil, Trash2, X, AlertCircle,
  CheckCircle2, Clock3, ShieldAlert, ArrowDownUp,
  LoaderCircle, Users
} from 'lucide-react';

import api from './services/api';
import './App.css';

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const SEVERITIES = ['Minor', 'Major', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  severity: 'Minor',
  status: 'Open',
  assignedDeveloper: '',
  stepsToReproduce: '',
};

const slug = (value = '') => value.toLowerCase().replace(/\s+/g, '-');

const errorMessage = (error) =>
  error?.response?.data?.message || error.message || 'Something went wrong.';

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';
}

function BugForm({ bug, onClose, onSaved }) {
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    ...(bug || {}),
    assignedDeveloper: bug?.assignedDeveloper || '',
    stepsToReproduce: bug?.stepsToReproduce || '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    if (form.title.length > 200 || form.description.length > 10000) {
      setError('Title or description exceeds the allowed length.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      severity: form.severity,
      status: form.status,
      assignedDeveloper: form.assignedDeveloper.trim(),
      stepsToReproduce: form.stepsToReproduce.trim(),
    };

    try {
      setSaving(true);

      if (bug?._id) {
        await api.patch(`/bugs/${bug._id}`, payload);
      } else {
        await api.post('/bugs', payload);
      }

      await onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="modal" role="dialog" aria-modal="true">
        <header className="modal-header">
          <h2>{bug ? 'Edit bug' : 'Report a new bug'}</h2>
          <button className="icon-button" onClick={onClose} disabled={saving}
            aria-label="Close form">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-body">
            {error && <div className="error-message">{error}</div>}

            <label>
              Bug title *
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter bug title"
                maxLength={200}
                required
              />
            </label>

            <label>
              Description *
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the issue"
                maxLength={10000}
                rows={4}
                required
              />
            </label>

            <div className="form-grid">
              <label>
                Priority
                <select name="priority" value={form.priority} onChange={handleChange}>
                  {PRIORITIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Severity
                <select name="severity" value={form.severity} onChange={handleChange}>
                  {SEVERITIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Status
                <select name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Assigned developer
                <input
                  name="assignedDeveloper"
                  value={form.assignedDeveloper}
                  onChange={handleChange}
                  placeholder="Developer name"
                />
              </label>
            </div>

            <label>
              Steps to reproduce
              <textarea
                name="stepsToReproduce"
                value={form.stepsToReproduce}
                onChange={handleChange}
                placeholder="Enter steps to reproduce the bug"
                rows={4}
              />
            </label>
          </div>

          <footer className="modal-footer">
            <button type="button" className="button secondary"
              onClick={onClose} disabled={saving}>
              Cancel
            </button>

            <button type="submit" className="button primary" disabled={saving}>
              {saving ? <LoaderCircle className="spin" size={17} /> : <CheckCircle2 size={17} />}
              {saving ? 'Saving...' : bug ? 'Save changes' : 'Create bug'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [page, setPage] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');

  const [showForm, setShowForm] = useState(false);
  const [editBug, setEditBug] = useState(null);
  const [details, setDetails] = useState(null);
  const [deleteBug, setDeleteBug] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBugs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/bugs');
      setBugs(response.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBugs();
  }, [loadBugs]);

  const stats = useMemo(() => ({
    total: bugs.length,
    open: bugs.filter((bug) => bug.status === 'Open').length,
    progress: bugs.filter((bug) => bug.status === 'In Progress').length,
    critical: bugs.filter((bug) => bug.priority === 'Critical').length,
    resolved: bugs.filter((bug) =>
      ['Resolved', 'Closed'].includes(bug.status)
    ).length,
  }), [bugs]);

  const filteredBugs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bugs.filter((bug) => {
      const matchesSearch = [
        bug.title,
        bug.description,
        bug.assignedDeveloper,
        bug.stepsToReproduce,
      ].some((value) => String(value || '').toLowerCase().includes(query));

      return (
        matchesSearch &&
        (!status || bug.status === status) &&
        (!priority || bug.priority === priority)
      );
    }).sort((a, b) => {
      const first = new Date(a.createdAt).getTime();
      const second = new Date(b.createdAt).getTime();

      return sortOrder === 'desc' ? second - first : first - second;
    });
  }, [bugs, search, status, priority, sortOrder]);

  function openCreate() {
    setEditBug(null);
    setShowForm(true);
  }

  function openEdit(bug) {
    setEditBug(bug);
    setShowForm(true);
  }

  async function viewBug(bug) {
    setDetails({ loading: true, id: bug._id });

    try {
      const response = await api.get(`/bugs/${bug._id}`);

      setDetails((current) =>
        current?.id === bug._id
          ? { bug: response.data, id: bug._id }
          : current
      );
    } catch (err) {
      setDetails((current) =>
        current?.id === bug._id
          ? { error: errorMessage(err), id: bug._id }
          : current
      );
    }
  }

  async function confirmDelete() {
    try {
      setDeleting(true);
      setActionError('');

      await api.delete(`/bugs/${deleteBug._id}`);

      setDeleteBug(null);
      await loadBugs();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const cards = [
    { label: 'Total bugs', count: stats.total, icon: Bug, color: 'blue' },
    { label: 'Open', count: stats.open, icon: AlertCircle, color: 'orange' },
    { label: 'In progress', count: stats.progress, icon: Clock3, color: 'purple' },
    { label: 'Critical', count: stats.critical, icon: ShieldAlert, color: 'red' },
    { label: 'Resolved / Closed', count: stats.resolved, icon: CheckCircle2, color: 'green' },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Bug size={25} /></div>
          <div>
            <strong>BugTrack</strong>
            <small>Issue Management</small>
          </div>
        </div>

        <nav>
          <button
            className={`nav-item ${page === 'Dashboard' ? 'active' : ''}`}
            onClick={() => setPage('Dashboard')}
          >
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button
            className={`nav-item ${page === 'All Bugs' ? 'active' : ''}`}
            onClick={() => setPage('All Bugs')}
          >
            <ListFilter size={19} /> All Bugs
          </button>
        </nav>

        <div className="connection-status">
          <span className={`connection-dot ${error ? 'offline' : loading ? 'pending' : ''}`} />
          {loading ? 'Connecting...' : error ? 'API unavailable' : 'API connected'}
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / <strong>{page}</strong></span>

          <div className="actions">
            <button className="button secondary" onClick={loadBugs} disabled={loading}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="button primary" onClick={openCreate}>
              <Plus size={18} /> New bug
            </button>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <h1>{page}</h1>
            <p>Track, manage and resolve software issues.</p>
          </div>

          {page === 'Dashboard' && (
            <section className="stats-grid">
              {cards.map(({ label, count, icon: Icon, color }) => (
                <article className="stat-card" key={label}>
                  <div className={`stat-icon ${color}`}><Icon size={21} /></div>
                  <span>{label}</span>
                  <strong>{loading || error ? '—' : count}</strong>
                </article>
              ))}
            </section>
          )}

          <section className="bugs-panel">
            <div className="panel-header">
              <div>
                <h2>Bug reports</h2>
                <p>{filteredBugs.length} issues</p>
              </div>
              <button className="button primary" onClick={openCreate}>
                <Plus size={17} /> Create bug
              </button>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={18} />
                <input
                  placeholder="Search bugs..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All statuses</option>
                {STATUSES.map((item) => <option key={item}>{item}</option>)}
              </select>

              <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                <option value="">All priorities</option>
                {PRIORITIES.map((item) => <option key={item}>{item}</option>)}
              </select>

              <button className="button secondary"
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}>
                <ArrowDownUp size={16} />
                {sortOrder === 'desc' ? 'Newest' : 'Oldest'}
              </button>
            </div>

            {error ? (
              <div className="empty-state">
                <AlertCircle size={38} />
                <h3>Unable to load bugs</h3>
                <p>{error}</p>
                <button className="button primary" onClick={loadBugs}>Try again</button>
              </div>
            ) : loading ? (
              <div className="empty-state">
                <LoaderCircle size={32} className="spin" />
                <p>Loading bugs...</p>
              </div>
            ) : filteredBugs.length === 0 ? (
              <div className="empty-state">
                <Bug size={42} />
                <h3>{bugs.length ? 'No matching bugs' : 'No bugs reported yet'}</h3>
                <p>{bugs.length ? 'Try adjusting your filters.' : 'Create your first bug report.'}</p>

                {!bugs.length && (
                  <button className="button primary" onClick={openCreate}>
                    <Plus size={18} /> Create bug
                  </button>
                )}
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Bug</th>
                      <th>Priority</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Assigned to</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBugs.map((bug) => (
                      <tr key={bug._id}>
                        <td>
                          <button className="bug-title" onClick={() => viewBug(bug)}>
                            {bug.title}
                          </button>
                        </td>
                        <td>
                          <span className={`badge priority-${slug(bug.priority)}`}>
                            {bug.priority}
                          </span>
                        </td>
                        <td>{bug.severity}</td>
                        <td>
                          <span className={`badge status-${slug(bug.status)}`}>
                            {bug.status}
                          </span>
                        </td>
                        <td>
                          <span className="assignee">
                            <Users size={15} />
                            {bug.assignedDeveloper || 'Unassigned'}
                          </span>
                        </td>
                        <td>{formatDate(bug.createdAt)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="icon-button" title="View"
                              onClick={() => viewBug(bug)}>
                              <Eye size={17} />
                            </button>

                            <button className="icon-button" title="Edit"
                              onClick={() => openEdit(bug)}>
                              <Pencil size={17} />
                            </button>

                            <button className="icon-button danger" title="Delete"
                              onClick={() => {
                                setActionError('');
                                setDeleteBug(bug);
                              }}>
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {showForm && (
        <BugForm
          bug={editBug}
          onClose={() => setShowForm(false)}
          onSaved={loadBugs}
        />
      )}

      {details && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true">
            <header className="modal-header">
              <h2>Bug details</h2>
              <button className="icon-button" onClick={() => setDetails(null)}>
                <X size={20} />
              </button>
            </header>

            <div className="form-body">
              {details.loading ? (
                <p>Loading details...</p>
              ) : details.error ? (
                <div className="error-message">{details.error}</div>
              ) : (
                <>
                  <h2>{details.bug.title}</h2>
                  <p>{details.bug.description}</p>

                  <div className="details-grid">
                    <div><small>Priority</small><strong>{details.bug.priority}</strong></div>
                    <div><small>Severity</small><strong>{details.bug.severity}</strong></div>
                    <div><small>Status</small><strong>{details.bug.status}</strong></div>
                    <div><small>Assigned to</small><strong>{details.bug.assignedDeveloper || 'Unassigned'}</strong></div>
                    <div><small>Created</small><strong>{formatDate(details.bug.createdAt)}</strong></div>
                    <div><small>Updated</small><strong>{formatDate(details.bug.updatedAt)}</strong></div>
                  </div>

                  <h3>Steps to reproduce</h3>
                  <p className="reproduction">
                    {details.bug.stepsToReproduce || 'No steps provided.'}
                  </p>
                </>
              )}
            </div>

            <footer className="modal-footer">
              <button className="button secondary" onClick={() => setDetails(null)}>
                Close
              </button>
            </footer>
          </section>
        </div>
      )}

      {deleteBug && (
        <div className="modal-backdrop">
          <section className="modal confirmation" role="alertdialog" aria-modal="true">
            <div className="form-body">
              <Trash2 size={32} color="#dc2626" />
              <h2>Delete bug?</h2>
              <p>Are you sure you want to delete "{deleteBug.title}"? This cannot be undone.</p>
              {actionError && <div className="error-message">{actionError}</div>}
            </div>

            <footer className="modal-footer">
              <button className="button secondary" onClick={() => setDeleteBug(null)}
                disabled={deleting}>
                Cancel
              </button>

              <button className="button delete-button" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete bug'}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;