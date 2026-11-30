import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoginPage from './LoginPage.jsx';
import PageList from './PageList.jsx';
import PostList from './PostList.jsx';
import Designer from './Designer.jsx';
import PostEditor from './PostEditor.jsx';
import { setUnauthorizedHandler } from '../api.js';

// the owner's dashboard, opened at /admin
export default function AdminApp() {
  const [username, setUsername] = useState(localStorage.getItem('blogcms_user'));
  const [tab, setTab] = useState('pages');
  const [openPageId, setOpenPageId] = useState(null);
  // undefined = no post is open, null = writing a new post, a number = editing that post
  const [openPostId, setOpenPostId] = useState(undefined);

  function handleLoggedIn(token, name) {
    localStorage.setItem('blogcms_token', token);
    localStorage.setItem('blogcms_user', name);
    setUsername(name);
  }

  function handleLogout() {
    localStorage.removeItem('blogcms_token');
    localStorage.removeItem('blogcms_user');
    setUsername(null);
    setOpenPageId(null);
    setOpenPostId(undefined);
  }

  // if the server says the token is no longer valid, go back to the login screen
  useEffect(() => {
    setUnauthorizedHandler(handleLogout);
  }, []);

  useEffect(() => {
    document.title = 'Dashboard | BlogCMS';
  }, []);

  if (!username) {
    return <LoginPage onLoggedIn={handleLoggedIn} />;
  }

  let content;
  if (openPageId !== null) {
    content = <Designer pageId={openPageId} onBack={() => setOpenPageId(null)} />;
  } else if (openPostId !== undefined) {
    content = <PostEditor key={openPostId} postId={openPostId} onBack={() => setOpenPostId(undefined)} />;
  } else {
    content = (
      <div className="container">
        <div className="tabs">
          <button className={tab === 'pages' ? 'tab tab-active' : 'tab'} onClick={() => setTab('pages')}>
            Pages
          </button>
          <button className={tab === 'posts' ? 'tab tab-active' : 'tab'} onClick={() => setTab('posts')}>
            Posts
          </button>
        </div>

        {tab === 'pages' ? (
          <PageList onOpen={setOpenPageId} />
        ) : (
          <PostList onNew={() => setOpenPostId(null)} onEdit={setOpenPostId} />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">BlogCMS</span>
        <div className="topbar-right">
          <Link to="/" target="_blank" className="btn btn-light">View site</Link>
          <span className="user-name">{username}</span>
          <button className="btn btn-light" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <main>{content}</main>
    </div>
  );
}
