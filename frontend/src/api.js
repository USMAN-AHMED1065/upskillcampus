// all the calls to the Spring Boot server are in this file

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

let onUnauthorized = null;

// AdminApp gives us a function that logs the user out when the token stops working
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function getToken() {
  return localStorage.getItem('blogcms_token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const response = await fetch(API_URL + path, { ...options, headers });

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && token && path.startsWith('/api/admin') && onUnauthorized) {
      onUnauthorized();
    }
    throw new Error(data && data.error ? data.error : 'Something went wrong (' + response.status + ')');
  }
  return data;
}

// ---------- login and register ----------
export function login(username, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
}

// true only while the site has no owner account yet
export function isRegistrationOpen() {
  return request('/api/auth/registration-open');
}

export function register(username, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  });
}

// ---------- pages (owner only) ----------
export function listPages() {
  return request('/api/admin/pages');
}

export function getPage(id) {
  return request('/api/admin/pages/' + id);
}

export function createPage(title) {
  return request('/api/admin/pages', {
    method: 'POST',
    body: JSON.stringify({ title })
  });
}

export function updatePage(id, pageData) {
  return request('/api/admin/pages/' + id, {
    method: 'PUT',
    body: JSON.stringify(pageData)
  });
}

export function deletePage(id) {
  return request('/api/admin/pages/' + id, { method: 'DELETE' });
}

// ---------- posts (owner only) ----------
export function listMyPosts() {
  return request('/api/admin/posts');
}

export function getMyPost(id) {
  return request('/api/admin/posts/' + id);
}

export function createPost(postData) {
  return request('/api/admin/posts', {
    method: 'POST',
    body: JSON.stringify(postData)
  });
}

export function updatePost(id, postData) {
  return request('/api/admin/posts/' + id, {
    method: 'PUT',
    body: JSON.stringify(postData)
  });
}

export function publishPost(id) {
  return request('/api/admin/posts/' + id + '/publish', { method: 'PUT' });
}

export function unpublishPost(id) {
  return request('/api/admin/posts/' + id + '/unpublish', { method: 'PUT' });
}

export function deletePost(id) {
  return request('/api/admin/posts/' + id, { method: 'DELETE' });
}

// ---------- public (anyone can read these) ----------
export function getPublishedPosts() {
  return request('/api/posts');
}

export function getPublishedPostBySlug(slug) {
  return request('/api/posts/' + encodeURIComponent(slug));
}

export function getPublishedPages() {
  return request('/api/pages');
}

export function getPublishedPageBySlug(slug) {
  return request('/api/pages/' + encodeURIComponent(slug));
}
