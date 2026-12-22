import React, { useEffect, useId, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { DEMO_AUTH } from '../services/auth.js';

export default function Login({ closing = false, onSubmit, onCancel }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const emailRef = useRef(null);
  const titleId = useId();

  useEffect(() => { emailRef.current?.focus(); }, []);
  useEffect(() => {
    function onKey(event) { if (event.key === 'Escape' && !busy) onCancel(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, busy]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextEmail = email.trim();
    if (!nextEmail || !password) {
      setError(DEMO_AUTH ? 'Enter a username and password.' : 'Enter your email and password.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onSubmit({ email: nextEmail, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return <div className={'overlay login-overlay' + (closing ? ' closing' : '')} onMouseDown={event => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
    <form className="login-window" role="dialog" aria-modal="true" aria-labelledby={titleId} onSubmit={submit}>
      <div className="logo"><Icon name="layers" /></div>
      <div className="eyebrow">ADMIN PORTAL</div>
      <h1 id={titleId}>Sign in</h1>
      <p className="sub">Use your admin account to manage documents and support tickets.</p>
      {DEMO_AUTH && <div className="login-demo">Demo mode: any username and password signs in.</div>}
      {error && <div className="login-error" role="alert">{error}</div>}
      <label className="field">{DEMO_AUTH ? 'Username or email' : 'Email'}
        <input ref={emailRef} type={DEMO_AUTH ? 'text' : 'email'} name="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} />
      </label>
      <label className="field">Password
        <input type="password" name="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
      </label>
      <div className="login-actions">
        <button type="button" className="text-button" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </div>
    </form>
  </div>;
}
