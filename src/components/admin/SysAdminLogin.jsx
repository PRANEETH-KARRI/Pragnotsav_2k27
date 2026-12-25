import { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { SYS_ADMIN_EMAIL, signInSysAdmin } from '../../lib/supabaseClient';

export default function SysAdminLogin({ onLogin, onExit }) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const { user, error: signInError } = await signInSysAdmin(password);
      if (signInError || !user) {
        setError(signInError || 'Invalid Sys Admin credentials.');
        return;
      }
      onLogin(user);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <span className="admin-badge">
          <Lock size={12} aria-hidden="true" />
          <span>Sys Admin</span>
        </span>
        <h1 className="admin-login__title">Sys Admin Sign In</h1>

        <input
          type="text"
          name="username"
          value={SYS_ADMIN_EMAIL}
          autoComplete="username"
          readOnly
          hidden
        />
        <label className="admin-field">
          <span className="admin-field__label">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--neon admin-submit" disabled={submitting}>
          {submitting ? 'Verifying...' : 'Sign in as Sys Admin'}
        </button>

        <button type="button" className="btn btn--outline btn--sm" onClick={onExit}>
          <ArrowLeft size={15} />
          <span>Back to website</span>
        </button>
      </form>
    </main>
  );
}
