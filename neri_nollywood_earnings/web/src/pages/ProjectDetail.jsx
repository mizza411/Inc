import React, { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../api.js';
import Notice from '../components/Notice.jsx';

const DOC_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'licence', label: 'Licence' },
  { value: 'mandate', label: 'Mandate' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'other', label: 'Other' },
];

const ACCEPTED = 'application/pdf,image/jpeg,image/png,image/heic';

function toError(err, fallback) {
  return err instanceof ApiError ? err : { message: fallback };
}

export default function ProjectDetail({ org, projectId, onBack }) {
  const [project, setProject] = useState(null);
  const [cast, setCast] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [performerName, setPerformerName] = useState('');
  const [roleName, setRoleName] = useState('');
  const [addingPerformer, setAddingPerformer] = useState(false);

  const [docType, setDocType] = useState('contract');
  const [uploading, setUploading] = useState(false);
  const [busyDoc, setBusyDoc] = useState(null);
  const fileInput = useRef(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [projectPayload, castPayload, docPayload] = await Promise.all([
        api.getProject(org.id, projectId),
        api.listCast(org.id, projectId),
        api.listDocuments(org.id, projectId),
      ]);
      setProject(projectPayload.data);
      setCast(castPayload.data);
      setDocuments(docPayload.data);
    } catch (err) {
      setError(toError(err, 'This project could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org.id, projectId]);

  async function addPerformer(event) {
    event.preventDefault();
    setAddingPerformer(true);
    setError(null);
    try {
      const payload = await api.addPerformer(org.id, {
        display_name: performerName.trim(),
        role_name: roleName.trim() || undefined,
        project_id: projectId,
      });
      setCast((prev) => [...prev, payload.data]);
      setPerformerName('');
      setRoleName('');
    } catch (err) {
      setError(toError(err, 'That performer could not be added.'));
    } finally {
      setAddingPerformer(false);
    }
  }

  async function upload(file) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('doc_type', docType);
      form.append('project_id', projectId);
      form.append('file', file);
      const payload = await api.uploadDocument(org.id, form);
      setDocuments((prev) => [payload.data, ...prev]);
    } catch (err) {
      setError(toError(err, 'That file could not be uploaded.'));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  async function openOnce(docId) {
    setBusyDoc(docId);
    setError(null);
    try {
      await api.openDocumentOnce(org.id, docId);
    } catch (err) {
      setError(toError(err, 'That document could not be opened.'));
    } finally {
      setBusyDoc(null);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <div className="text-secondary small">Loading project.</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <button
        type="button"
        className="btn btn-link px-0 mb-2"
        onClick={onBack}
        title="Back to the project list"
      >
        Back to projects
      </button>

      <h1 className="h4 mb-1">{project ? project.title : 'Project'}</h1>
      <p className="text-secondary small mb-4">
        Cast and contract record for this project. A file downloads once, then the link is spent.
      </p>

      <Notice error={error} onDismiss={() => setError(null)} />

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="neri-card p-3">
            <h2 className="h6 mb-3">Cast</h2>

            <form className="row g-2 mb-3" onSubmit={addPerformer}>
              <div className="col-12">
                <label htmlFor="performer-name" className="form-label small mb-1">
                  Performer name
                </label>
                <input
                  id="performer-name"
                  className="form-control form-control-sm"
                  value={performerName}
                  onChange={(e) => setPerformerName(e.target.value)}
                  maxLength={160}
                  placeholder="Ngozi Eze"
                />
              </div>
              <div className="col-12">
                <label htmlFor="performer-role" className="form-label small mb-1">
                  Role in this film <span className="text-secondary">(optional)</span>
                </label>
                <input
                  id="performer-role"
                  className="form-control form-control-sm"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  maxLength={120}
                  placeholder="Adaeze"
                />
              </div>
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-sm btn-dark w-100"
                  disabled={addingPerformer || performerName.trim().length === 0}
                  title="Add this performer to the cast"
                >
                  {addingPerformer ? 'Adding' : 'Add to cast'}
                </button>
              </div>
            </form>

            {cast.length === 0 ? (
              <div className="text-secondary small">No cast added yet.</div>
            ) : (
              <ul className="list-unstyled mb-0">
                {cast.map((person) => (
                  <li key={person.id} className="py-2 border-top">
                    <div className="fw-semibold small">{person.display_name}</div>
                    <div className="text-secondary small">
                      {person.role_name ? person.role_name : 'Role not recorded'}
                      {person.role_note ? ` - ${person.role_note}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="neri-card p-3">
            <h2 className="h6 mb-3">Documents</h2>

            <div className="row g-2 align-items-end mb-3">
              <div className="col-sm-5">
                <label htmlFor="doc-type" className="form-label small mb-1">
                  Document type
                </label>
                <select
                  id="doc-type"
                  className="form-select form-select-sm"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                >
                  {DOC_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-sm-7">
                <label htmlFor="doc-file" className="form-label small mb-1">
                  File
                </label>
                <input
                  id="doc-file"
                  ref={fileInput}
                  type="file"
                  className="form-control form-control-sm"
                  accept={ACCEPTED}
                  disabled={uploading}
                  onChange={(e) => upload(e.target.files && e.target.files[0])}
                />
              </div>
            </div>

            <p className="text-secondary small">
              PDF, JPEG, PNG or HEIC. Page count is read on upload, and a file that cannot
              be read is kept and marked unreadable rather than treated as good.
            </p>

            {uploading ? <div className="text-secondary small mb-2">Uploading.</div> : null}

            {documents.length === 0 ? (
              <div className="text-secondary small">No documents for this project yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col">Type</th>
                      <th scope="col">Status</th>
                      <th scope="col">Pages</th>
                      <th scope="col">Version</th>
                      <th scope="col" className="text-end">Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc.id}>
                        <td className="text-capitalize">{doc.doc_type}</td>
                        <td>
                          <span className="badge neri-badge-soft">{doc.status}</span>
                          {doc.unreadable_reason ? (
                            <div className="neri-mono mt-1">{doc.unreadable_reason}</div>
                          ) : null}
                        </td>
                        <td>{doc.page_count === null ? '-' : doc.page_count}</td>
                        <td>{doc.version_no === null ? '-' : doc.version_no}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            disabled={busyDoc === doc.id || doc.status === 'unreadable'}
                            onClick={() => openOnce(doc.id)}
                            title="Download this document once, then the link is spent"
                          >
                            {busyDoc === doc.id ? 'Saving' : 'Download once'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
