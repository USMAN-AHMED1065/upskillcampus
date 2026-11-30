import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPublishedPageBySlug } from '../api.js';
import PageContent from './PageContent.jsx';
import NotFound from './NotFound.jsx';

// any page the owner made, opened by its slug, for example /about
export default function PublicPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setPage(null);
    setNotFound(false);
    getPublishedPageBySlug(slug)
      .then(setPage)
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return <NotFound />;
  }
  if (!page) {
    return <div className="site-page"><p className="muted">Loading...</p></div>;
  }
  return <PageContent page={page} />;
}
