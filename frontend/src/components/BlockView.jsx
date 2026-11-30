import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublishedPosts } from '../api.js';
import { formatDate, makeExcerpt } from '../site/helpers.js';

// shows one block the way a visitor will see it. It is used by the preview in the
// designer and by the public site. In the preview the post links are switched off
// (linkPosts is false) so the owner does not leave the designer by accident.
export default function BlockView({ block, linkPosts = true }) {
  switch (block.blockType) {
    case 'HEADING':
      return <h2 className="view-heading">{block.content}</h2>;

    case 'TEXT':
      // the server removes scripts from text blocks when the page is saved
      return <div className="view-text" dangerouslySetInnerHTML={{ __html: block.content }} />;

    case 'IMAGE':
      if (!block.content) {
        return <div className="view-missing">No image link added yet</div>;
      }
      return <img className="view-image" src={block.content} alt="" />;

    case 'POST_LIST':
      return <LatestPosts count={parseInt(block.content, 10) || 5} linkPosts={linkPosts} />;

    case 'DIVIDER':
      return <hr className="view-divider" />;

    default:
      return null;
  }
}

function LatestPosts({ count, linkPosts }) {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    getPublishedPosts()
      .then((data) => setPosts(data.slice(0, count)))
      .catch(() => setPosts([]));
  }, [count]);

  if (posts === null) {
    return <p className="muted">Loading posts...</p>;
  }
  if (posts.length === 0) {
    return <div className="view-missing">No published posts yet</div>;
  }

  return (
    <div className="view-posts">
      {posts.map((post) => (
        <div key={post.id} className="view-post-card">
          <div className="view-post-title">
            {linkPosts ? <Link to={'/blog/' + post.slug}>{post.title}</Link> : post.title}
          </div>
          <div className="muted small">{formatDate(post.createdAt)}</div>
          <div className="view-post-excerpt">{makeExcerpt(post.content, 120)}</div>
        </div>
      ))}
    </div>
  );
}
