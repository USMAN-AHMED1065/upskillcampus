import { useEffect, useState } from 'react';
import { listPages, createPage, deletePage } from '../api.js';

export default function PageList({ onOpen }) {
  const [pages, setPages] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadPages() {
    try {
      const data = await listPages();
      setPages(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPages();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    setError('');

    try {
      const created = await createPage(newTitle.trim());
      setNewTitle('');
      onOpen(created.id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(page) {
    if (!window.confirm('Delete the page "' + page.title + '"? This cannot be undone.')) return;

    try {
      await deletePage(page.id);
      loadPages();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Your pages</h2>

      <form className="new-page-form" onSubmit={handleCreate}>
        <input
          placeholder="Title of a new page, for example Home"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button className="btn btn-primary">Create page</button>
      </form>

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : pages.length === 0 ? (
        <div className="empty-state">You have no pages yet. Create your first one above.</div>
      ) : (
        <ul className="page-list">
          {pages.map((page) => (
            <li key={page.id} className="page-row">
              <div>
                <div className="page-title">{page.title}</div>
                <div className="muted small">/{page.slug} · {page.blockCount} blocks</div>
              </div>
              <div className="row-actions">
                <span className={page.published ? 'badge badge-green' : 'badge'}>
                  {page.published ? 'Published' : 'Draft'}
                </span>
                {page.published && (
                  <a
                    className="btn btn-light"
                    href={page.slug === 'home' ? '/' : '/' + page.slug}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View
                  </a>
                )}
                <button className="btn btn-light" onClick={() => onOpen(page.id)}>Open designer</button>
                <button className="btn btn-danger-light" onClick={() => handleDelete(page)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
