import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { getPublishedPages } from '../api.js';
import { SITE_NAME } from './helpers.js';

// the header, the menu and the footer that every public page has
export default function SiteLayout() {
  const [menuPages, setMenuPages] = useState([]);

  useEffect(() => {
    getPublishedPages()
      .then((pages) => setMenuPages(pages.filter((p) => p.slug !== 'home')))
      .catch(() => setMenuPages([]));
  }, []);

  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="site-name">{SITE_NAME}</Link>
          <nav className="site-nav">
            {menuPages.map((page) => (
              <NavLink key={page.id} to={'/' + page.slug}>{page.title}</NavLink>
            ))}
            <NavLink to="/blog">Blog</NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <Link to="/admin">Owner login</Link>
      </footer>
    </div>
  );
}
