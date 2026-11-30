import { useEffect, useState } from 'react';
import { listMyPosts, publishPost, unpublishPost, deletePost } from '../api.js';

export default function PostList({ onNew, onEdit }) {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadPosts() {
    try {
      const data = await listMyPosts();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function togglePublish(post) {
    setError('');
    try {
      if (post.status === 'PUBLISHED') {
        await unpublishPost(post.id);
      } else {
        await publishPost(post.id);
      }
      loadPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(post) {
    if (!window.confirm('Delete the post "' + post.title + '"? This cannot be undone.')) return;

    try {
      await deletePost(post.id);
      loadPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="list-heading">
        <h2>Your posts</h2>
        <button className="btn btn-primary" onClick={onNew}>Write a new post</button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : posts.length === 0 ? (
        <div className="empty-state">You have not written any posts yet.</div>
      ) : (
        <ul className="page-list">
          {posts.map((post) => (
            <li key={post.id} className="page-row">
              <div>
                <div className="page-title">{post.title}</div>
                <div className="muted small">
                  Last edited {new Date(post.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="row-actions">
                <span className={post.status === 'PUBLISHED' ? 'badge badge-green' : 'badge'}>
                  {post.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                </span>
                {post.status === 'PUBLISHED' && (
                  <a className="btn btn-light" href={'/blog/' + post.slug} target="_blank" rel="noreferrer">
                    View
                  </a>
                )}
                <button className="btn btn-light" onClick={() => onEdit(post.id)}>Edit</button>
                <button className="btn btn-light" onClick={() => togglePublish(post)}>
                  {post.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                </button>
                <button className="btn btn-danger-light" onClick={() => handleDelete(post)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
