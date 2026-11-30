import { useEffect, useState } from 'react';
import { createPost, getMyPost, updatePost } from '../api.js';
import RichTextBlock from './RichTextBlock.jsx';

function makeSnapshot(title, content, status) {
  return JSON.stringify({ title, content, status });
}

// write or edit one blog post. postId is null when it is a new post.
export default function PostEditor({ postId, onBack }) {
  const [currentId, setCurrentId] = useState(postId);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [slug, setSlug] = useState('');
  const [savedSnapshot, setSavedSnapshot] = useState(makeSnapshot('', '', 'DRAFT'));
  const [loading, setLoading] = useState(postId !== null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (postId === null) return;

    getMyPost(postId)
      .then((post) => {
        setTitle(post.title);
        setContent(post.content || '');
        setStatus(post.status);
        setSlug(post.slug);
        setSavedSnapshot(makeSnapshot(post.title, post.content || '', post.status));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [postId]);

  const hasUnsavedChanges = !loading && makeSnapshot(title, content, status) !== savedSnapshot;

  async function handleSave() {
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const postData = { title, content, status };
      const saved = currentId === null
        ? await createPost(postData)
        : await updatePost(currentId, postData);

      setCurrentId(saved.id);
      setSlug(saved.slug);
      setSavedSnapshot(makeSnapshot(title, content, status));
      setMessage('Saved');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  function handleBack() {
    if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Leave without saving?')) {
      return;
    }
    onBack();
  }

  if (loading) {
    return <div className="container"><p className="muted">Loading post...</p></div>;
  }

  return (
    <div className="post-editor">
      <div className="post-editor-bar">
        <button className="btn btn-light" onClick={handleBack}>← All posts</button>

        <div className="designer-actions">
          {hasUnsavedChanges && <span className="unsaved">Unsaved changes</span>}
          {!hasUnsavedChanges && message && <span className="saved-note">{message}</span>}

          {slug && status === 'PUBLISHED' && !hasUnsavedChanges && (
            <a className="btn btn-light" href={'/blog/' + slug} target="_blank" rel="noreferrer">View live</a>
          )}

          <select value={status} onChange={(e) => setStatus(e.target.value)} className="status-select">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>

          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving || !hasUnsavedChanges || !title.trim()}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <input
        className="post-title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Post title"
      />

      <RichTextBlock key={postId === null ? 'new' : postId} value={content} onChange={setContent} tall />
    </div>
  );
}
