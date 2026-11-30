import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublishedPosts } from '../api.js';
import { SITE_NAME, formatDate, makeExcerpt, readingTime } from './helpers.js';

export default function BlogList() {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    document.title = 'Blog | ' + SITE_NAME;
    getPublishedPosts()
      .then(setPosts)
      .catch(() => setPosts([]));
  }, []);

  if (posts === null) {
    return <div className="site-page"><p className="muted">Loading posts...</p></div>;
  }

  return (
    <div className="site-page">
      <h1 className="blog-heading">Blog</h1>

      {posts.length === 0 ? (
        <div className="view-missing">No posts have been published yet</div>
      ) : (
        posts.map((post) => (
          <article key={post.id} className="post-card">
            <h2 className="post-card-title">
              <Link to={'/blog/' + post.slug}>{post.title}</Link>
            </h2>
            <div className="muted small">
              {formatDate(post.createdAt)} · {readingTime(post.content)} min read
            </div>
            <p className="post-excerpt">{makeExcerpt(post.content)}</p>
            <Link className="read-more" to={'/blog/' + post.slug}>Read more →</Link>
          </article>
        ))
      )}
    </div>
  );
}
