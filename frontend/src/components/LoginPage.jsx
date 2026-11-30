import { useState } from 'react';
import { login, register } from '../api.js';

export default function LoginPage({ onLoggedIn }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = isRegister
        ? await register(username, email, password)
        : await login(username, password);
      onLoggedIn(result.token, result.username);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>BlogCMS</h1>
        <p className="muted">{isRegister ? 'Create your owner account' : 'Log in to design your site'}</p>

        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />

        {isRegister && (
          <>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </>
        )}

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <div className="error-box">{error}</div>}

        <button className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
        </button>

        <button type="button" className="link-button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
          {isRegister ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </div>
  );
}
