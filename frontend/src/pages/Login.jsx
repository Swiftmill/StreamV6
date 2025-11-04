import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Spinner from '../components/Spinner.jsx';

export default function LoginPage() {
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = React.useState({ username: '', password: '' });
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (!loading && user) {
      navigate('/app', { replace: true });
    }
  }, [user, loading, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      await login(form);
      navigate('/app', { replace: true });
    } catch (err) {
      setError('Identifiants invalides');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-black via-neutral-950 to-black p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-6 rounded-3xl bg-surface/80 p-10 shadow-2xl backdrop-blur"
      >
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold text-white">StreamV6</h1>
          <p className="text-sm text-neutral-300">Connectez-vous pour reprendre vos films et séries</p>
        </div>
        <label className="block space-y-2 text-left">
          <span className="text-sm font-semibold text-neutral-200">Identifiant</span>
          <input
            type="text"
            required
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
            placeholder="admin"
          />
        </label>
        <label className="block space-y-2 text-left">
          <span className="text-sm font-semibold text-neutral-200">Mot de passe</span>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
            placeholder="••••••••"
          />
        </label>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:opacity-70"
        >
          {loading ? <Spinner size={20} /> : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
