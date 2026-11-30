import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublishedPostBySlug } from '../api.js';
import NotFound from './NotFound.jsx';
import { SITE_NAME, formatDate, readingTime } from './helpers.js';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setPost(null);
    setNotFound(false);
    getPublishedPostBySlug(slug)
      .then((data) => {
        setPost(data);
        document.title = data.title + ' | ' + SITE_NAME;
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return <NotFound />;
  }
  if (!post) {
    return <div className="site-page"><p className="muted">Loading...</p></div>;
  }

  return (
    <div className="site-page">
      <article>
        <h1 className="post-title">{post.title}</h1>
        <div className="muted post-meta">
          {post.authorName} · {formatDate(post.createdAt)} · {readingTime(post.content)} min read
        </div>

        {/* the server cleans the html of a post before saving it */}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: post.content }} />
      </article>

      <Link className="read-more" to="/blog">← Back to all posts</Link>
    </div>
  );
}
