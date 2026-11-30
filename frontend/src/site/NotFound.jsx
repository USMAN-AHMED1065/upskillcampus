import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found';
  }, []);

  return (
    <div className="site-page not-found">
      <h1>Page not found</h1>
      <p className="muted">This page does not exist, or it is not published yet.</p>
      <Link to="/" className="btn btn-primary">Go to the home page</Link>
    </div>
  );
}
