import React, { useEffect, useState } from 'react';
import { api, ApiError } from '../api.js';
import Notice from '../components/Notice.jsx';

const FORMATS = [
  { value: 'feature', label: 'Feature film' },
  { value: 'series', label: 'Series' },
  { value: 'short', label: 'Short' },
  { value: 'other', label: 'Other' },
];

export default function Projects({ org, onOpenProject }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState('feature');
  const [startDate, setStartDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const payload = await api.listProjects(org.id);
      setProjects(payload.data);
    } catch (err) {
      setError(err instanceof ApiError ? err : { message: 'The project list could not be loaded.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org.id]);

  async function create(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = await api.createProject(org.id, {
        title: title.trim(),
        format,
        start_date: startDate || undefined,
      });
      setProjects((prev) => [payload.data, ...prev]);
      setTitle('');
      setStartDate('');
      setFormat('feature');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof ApiError ? err : { message: 'The project could not be created.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h1 className="h4 mb-1">Projects</h1>
          <p className="text-secondary small mb-0">
            Each film or series holds its own cast and its own document record.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-dark"
          onClick={() => setShowForm((v) => !v)}
          title={showForm ? 'Close the new project form' : 'Add a new project'}
        >
          {showForm ? 'Cancel' : 'New project'}
        </button>
      </div>

      <Notice error={error} onDismiss={() => setError(null)} />

      {showForm ? (
        <form className="neri-card p-3 mb-4" onSubmit={create}>
          <div className="row g-3">
            <div className="col-md-5">
              <label htmlFor="project-title" className="form-label">
                Title
              </label>
              <input
                id="project-title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                placeholder="The Surulere Job"
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="project-format" className="form-label">
                Format
              </label>
              <select
                id="project-format"
                className="form-select"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
              >
                {FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="project-start" className="form-label">
                Start date <span className="text-secondary">(optional)</span>
              </label>
              <input
                id="project-start"
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-1 d-flex align-items-end">
              <button
                type="submit"
                className="btn btn-dark w-100"
                disabled={saving || title.trim().length === 0}
                title="Save this project"
              >
                {saving ? 'Saving' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {loading ? (
        <div className="text-secondary small">Loading projects.</div>
      ) : projects.length === 0 ? (
        <div className="neri-card p-4 text-center">
          <div className="fw-semibold mb-1">No projects yet.</div>
          <div className="text-secondary small">
            Add the first film or series, then add its cast and its contracts.
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {projects.map((project) => (
            <div className="col-md-6 col-lg-4" key={project.id}>
              <button
                type="button"
                className="neri-card neri-card-link p-3 w-100 text-start bg-white"
                onClick={() => onOpenProject(project.id)}
                title={`Open ${project.title}`}
              >
                <div className="fw-semibold">{project.title}</div>
                <div className="mt-2 d-flex gap-2 flex-wrap">
                  <span className="badge neri-badge-soft">
                    {FORMATS.find((f) => f.value === project.format)?.label || project.format}
                  </span>
                  <span className="badge neri-badge-soft">{project.status}</span>
                </div>
                {project.start_date ? (
                  <div className="text-secondary small mt-2">Started {project.start_date}</div>
                ) : null}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
