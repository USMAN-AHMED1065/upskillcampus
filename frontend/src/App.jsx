import { Routes, Route } from 'react-router-dom';
import AdminApp from './components/AdminApp.jsx';
import SiteLayout from './site/SiteLayout.jsx';
import HomePage from './site/HomePage.jsx';
import BlogList from './site/BlogList.jsx';
import BlogPost from './site/BlogPost.jsx';
import PublicPage from './site/PublicPage.jsx';

// /admin is the dashboard for the owner, everything else is the public site
export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminApp />} />

      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/:slug" element={<PublicPage />} />
      </Route>
    </Routes>
  );
}
