import { useEffect, useState } from 'react';
import { getPublishedPageBySlug } from '../api.js';
import PageContent from './PageContent.jsx';
import BlogList from './BlogList.jsx';

// the home page is the page called "home". If there is none, we show the blog instead.
export default function HomePage() {
  const [page, setPage] = useState(null);
  const [noHomePage, setNoHomePage] = useState(false);

  useEffect(() => {
    getPublishedPageBySlug('home')
      .then(setPage)
      .catch(() => setNoHomePage(true));
  }, []);

  if (noHomePage) {
    return <BlogList />;
  }
  if (!page) {
    return <div className="site-page"><p className="muted">Loading...</p></div>;
  }
  return <PageContent page={page} />;
}
