import React from 'react';
import { api } from '../utils/api.js';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';

const defaultMovie = {
  title: '',
  synopsis: '',
  year: new Date().getFullYear(),
  duration: 120,
  genres: '',
  tags: '',
  poster: '',
  backdrop: '',
  trailerUrl: '',
  streamUrl: '',
  published: false
};

const defaultCategory = {
  name: '',
  slug: '',
  type: 'mixed',
  order: 0,
  tags: ''
};

const defaultEpisode = {
  title: '',
  synopsis: '',
  season: 1,
  episode: 1,
  duration: 45,
  streamUrl: '',
  poster: '',
  published: true
};

const defaultSeriesMeta = {
  synopsis: '',
  genres: 'Drama',
  tags: '',
  year: new Date().getFullYear(),
  poster: '',
  backdrop: '',
  published: true
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = React.useState('movies');
  const [loading, setLoading] = React.useState(true);
  const [movies, setMovies] = React.useState([]);
  const [series, setSeries] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const [users, setUsers] = React.useState([]);
  const [movieForm, setMovieForm] = React.useState({ ...defaultMovie });
  const [categoryForm, setCategoryForm] = React.useState({ ...defaultCategory });
  const [episodeForm, setEpisodeForm] = React.useState({ ...defaultEpisode });
  const [seriesMeta, setSeriesMeta] = React.useState({ ...defaultSeriesMeta });
  const [newUser, setNewUser] = React.useState({ username: '', password: '', role: 'user' });
  const [seriesName, setSeriesName] = React.useState('');
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    async function bootstrap() {
      setLoading(true);
      try {
        const [{ data: moviesData }, { data: seriesData }, { data: categoriesData }, { data: usersData }] = await Promise.all([
          api.get('/catalog/movies'),
          api.get('/catalog/series'),
          api.get('/catalog/categories'),
          api.get('/auth/users')
        ]);
        setMovies(moviesData.movies);
        setSeries(seriesData.series);
        setCategories(categoriesData.categories);
        setUsers(usersData.users);
      } finally {
        setLoading(false);
      }
    }
    bootstrap();
  }, []);

  async function handleCreateMovie(event) {
    event.preventDefault();
    const payload = {
      ...movieForm,
      genres: movieForm.genres.split(',').map((value) => value.trim()).filter(Boolean),
      tags: movieForm.tags.split(',').map((value) => value.trim()).filter(Boolean),
      subtitles: []
    };
    const { data } = await api.post('/catalog/movies', payload);
    setMovies((prev) => [...prev, data.movie]);
    setMovieForm({ ...defaultMovie });
    setMessage('Film créé');
  }

  async function toggleMovie(movie) {
    const { data } = await api.put(`/catalog/movies/${movie.id}`, { published: !movie.published });
    setMovies((prev) => prev.map((m) => (m.id === movie.id ? data.movie : m)));
  }

  async function handleCreateCategory(event) {
    event.preventDefault();
    const payload = {
      ...categoryForm,
      tags: categoryForm.tags ? categoryForm.tags.split(',').map((tag) => tag.trim()) : undefined
    };
    const { data } = await api.post('/catalog/categories', payload);
    setCategories((prev) => {
      const others = prev.filter((cat) => cat.id !== data.category.id);
      return [...others, data.category];
    });
    setCategoryForm({ ...defaultCategory });
    setMessage('Catégorie sauvegardée');
  }

  async function handleCreateEpisode(event) {
    event.preventDefault();
    const payload = {
      ...episodeForm,
      subtitles: [],
      seriesSynopsis: seriesMeta.synopsis,
      genres: seriesMeta.genres.split(',').map((genre) => genre.trim()).filter(Boolean),
      tags: seriesMeta.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      year: seriesMeta.year,
      poster: seriesMeta.poster,
      backdrop: seriesMeta.backdrop,
      published: seriesMeta.published
    };
    const { data } = await api.post(`/catalog/series/${seriesName}/episodes`, payload);
    setSeries((prev) => {
      const others = prev.filter((s) => s.slug !== data.series.slug);
      return [...others, data.series];
    });
    setEpisodeForm({ ...defaultEpisode });
    setSeriesMeta({ ...defaultSeriesMeta });
    setMessage('Épisode enregistré');
  }

  async function toggleUserAccount(target) {
    await api.post(`/auth/users/${target.username}/toggle`, { disabled: !target.disabled });
    setUsers((prev) =>
      prev.map((userItem) =>
        userItem.username === target.username ? { ...userItem, disabled: !target.disabled } : userItem
      )
    );
  }

  async function handleCreateUser(event) {
    event.preventDefault();
    const { data } = await api.post('/auth/users', newUser);
    setUsers((prev) => [...prev, data.user]);
    setNewUser({ username: '', password: '', role: 'user' });
    setMessage('Utilisateur créé');
  }

  if (!user || user.role !== 'admin') {
    return <div className="p-10 text-white">Accès réservé aux administrateurs.</div>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-neutral-100">
      <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
        <div>
          <h1 className="text-4xl font-bold text-white">Panneau d'administration</h1>
          <p className="text-sm text-neutral-400">Gérez le catalogue, les utilisateurs et la mise en avant.</p>
        </div>
        {message && <div className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">{message}</div>}
        <div className="flex flex-wrap gap-3">
          {['movies', 'series', 'categories', 'users'].map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === key ? 'bg-accent text-white' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {key === 'movies' && 'Films'}
              {key === 'series' && 'Séries'}
              {key === 'categories' && 'Catégories'}
              {key === 'users' && 'Utilisateurs'}
            </button>
          ))}
        </div>

        {tab === 'movies' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-semibold text-white">Ajouter un film</h2>
            <form className="grid gap-4 rounded-3xl bg-surface/70 p-6" onSubmit={handleCreateMovie}>
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Titre" value={movieForm.title} onChange={(value) => setMovieForm((prev) => ({ ...prev, title: value }))} />
                <Input
                  label="Année"
                  type="number"
                  value={movieForm.year}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, year: Number(value) }))}
                />
                <Input
                  label="Durée (min)"
                  type="number"
                  value={movieForm.duration}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, duration: Number(value) }))}
                />
                <Input
                  label="Genres (séparés par des virgules)"
                  value={movieForm.genres}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, genres: value }))}
                />
                <Input
                  label="Tags"
                  value={movieForm.tags}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, tags: value }))}
                />
                <Input label="Poster" value={movieForm.poster} onChange={(value) => setMovieForm((prev) => ({ ...prev, poster: value }))} />
                <Input
                  label="Backdrop"
                  value={movieForm.backdrop}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, backdrop: value }))}
                />
                <Input
                  label="URL streaming"
                  value={movieForm.streamUrl}
                  onChange={(value) => setMovieForm((prev) => ({ ...prev, streamUrl: value }))}
                />
              </div>
              <label className="space-y-2">
                <span className="text-sm font-semibold text-neutral-200">Synopsis</span>
                <textarea
                  value={movieForm.synopsis}
                  onChange={(event) => setMovieForm((prev) => ({ ...prev, synopsis: event.target.value }))}
                  className="min-h-[120px] w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="self-start rounded-full bg-accent px-6 py-2 text-sm font-semibold text-white transition hover:bg-accent/90"
              >
                Sauvegarder
              </button>
            </form>
            <div className="rounded-3xl bg-surface/60 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Films</h3>
              <div className="space-y-3">
                {movies.map((movie) => (
                  <div
                    key={movie.id}
                    className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">{movie.title}</p>
                      <p className="text-xs text-neutral-400">{movie.year} · {movie.genres.join(', ')}</p>
                    </div>
                    <button
                      onClick={() => toggleMovie(movie)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold ${
                        movie.published ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-300'
                      }`}
                    >
                      {movie.published ? 'Publié' : 'Brouillon'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'series' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-semibold text-white">Ajouter ou mettre à jour un épisode</h2>
            <form className="grid gap-4 rounded-3xl bg-surface/70 p-6" onSubmit={handleCreateEpisode}>
              <Input label="Nom de la série" value={seriesName} onChange={setSeriesName} />
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Saison" type="number" value={episodeForm.season} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, season: Number(value) }))} />
                <Input label="Épisode" type="number" value={episodeForm.episode} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, episode: Number(value) }))} />
                <Input label="Titre" value={episodeForm.title} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, title: value }))} />
                <Input label="Durée" type="number" value={episodeForm.duration} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, duration: Number(value) }))} />
                <Input label="Poster épisode" value={episodeForm.poster} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, poster: value }))} />
                <Input label="URL streaming" value={episodeForm.streamUrl} onChange={(value) => setEpisodeForm((prev) => ({ ...prev, streamUrl: value }))} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Synopsis série" value={seriesMeta.synopsis} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, synopsis: value }))} />
                <Input label="Genres série" value={seriesMeta.genres} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, genres: value }))} />
                <Input label="Tags série" value={seriesMeta.tags} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, tags: value }))} />
                <Input label="Année" type="number" value={seriesMeta.year} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, year: Number(value) }))} />
                <Input label="Poster série" value={seriesMeta.poster} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, poster: value }))} />
                <Input label="Backdrop série" value={seriesMeta.backdrop} onChange={(value) => setSeriesMeta((prev) => ({ ...prev, backdrop: value }))} />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-neutral-200">
                <input
                  type="checkbox"
                  checked={seriesMeta.published}
                  onChange={(event) => setSeriesMeta((prev) => ({ ...prev, published: event.target.checked }))}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-900 text-accent"
                />
                Série publiée
              </label>
              <label className="space-y-2">
                <span className="text-sm font-semibold text-neutral-200">Synopsis</span>
                <textarea
                  value={episodeForm.synopsis}
                  onChange={(event) => setEpisodeForm((prev) => ({ ...prev, synopsis: event.target.value }))}
                  className="min-h-[120px] w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="self-start rounded-full bg-accent px-6 py-2 text-sm font-semibold text-white transition hover:bg-accent/90"
              >
                Sauvegarder l'épisode
              </button>
            </form>
            <div className="rounded-3xl bg-surface/60 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Séries</h3>
              <div className="space-y-3">
                {series.map((serie) => (
                  <div key={serie.slug} className="space-y-2 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white">{serie.title}</p>
                        <p className="text-xs text-neutral-400">{serie.seasons.length} saisons</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
                      {serie.genres.map((genre) => (
                        <span key={genre} className="rounded-full bg-neutral-800 px-2 py-1">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'categories' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-semibold text-white">Catégories</h2>
            <form className="grid gap-4 rounded-3xl bg-surface/70 p-6" onSubmit={handleCreateCategory}>
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Nom" value={categoryForm.name} onChange={(value) => setCategoryForm((prev) => ({ ...prev, name: value }))} />
                <Input label="Slug" value={categoryForm.slug} onChange={(value) => setCategoryForm((prev) => ({ ...prev, slug: value }))} />
                <label className="space-y-2 text-sm font-semibold text-neutral-200">
                  Type
                  <select
                    value={categoryForm.type}
                    onChange={(event) => setCategoryForm((prev) => ({ ...prev, type: event.target.value }))}
                    className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="mixed">Mixte</option>
                    <option value="movies">Films</option>
                    <option value="series">Séries</option>
                  </select>
                </label>
                <Input
                  label="Ordre"
                  type="number"
                  value={categoryForm.order}
                  onChange={(value) => setCategoryForm((prev) => ({ ...prev, order: Number(value) }))}
                />
                <Input
                  label="Tags (séparés par des virgules)"
                  value={categoryForm.tags}
                  onChange={(value) => setCategoryForm((prev) => ({ ...prev, tags: value }))}
                />
              </div>
              <button
                type="submit"
                className="self-start rounded-full bg-accent px-6 py-2 text-sm font-semibold text-white transition hover:bg-accent/90"
              >
                Sauvegarder la catégorie
              </button>
            </form>
            <div className="rounded-3xl bg-surface/60 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Liste</h3>
              <div className="space-y-3">
                {categories
                  .sort((a, b) => a.order - b.order)
                  .map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4"
                    >
                      <div>
                        <p className="font-semibold text-white">{category.name}</p>
                        <p className="text-xs text-neutral-400">{category.slug} · {category.type}</p>
                      </div>
                      {category.tags && <p className="text-xs text-neutral-500">Tags : {category.tags.join(', ')}</p>}
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'users' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-semibold text-white">Utilisateurs</h2>
            <form className="grid gap-4 rounded-3xl bg-surface/70 p-6" onSubmit={handleCreateUser}>
              <div className="grid gap-4 md:grid-cols-3">
                <Input label="Identifiant" value={newUser.username} onChange={(value) => setNewUser((prev) => ({ ...prev, username: value }))} />
                <Input label="Mot de passe" value={newUser.password} onChange={(value) => setNewUser((prev) => ({ ...prev, password: value }))} type="password" />
                <label className="space-y-2 text-sm font-semibold text-neutral-200">
                  Rôle
                  <select
                    value={newUser.role}
                    onChange={(event) => setNewUser((prev) => ({ ...prev, role: event.target.value }))}
                    className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="user">Utilisateur</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
              </div>
              <button
                type="submit"
                className="self-start rounded-full bg-accent px-6 py-2 text-sm font-semibold text-white transition hover:bg-accent/90"
              >
                Créer l'utilisateur
              </button>
            </form>
            <div className="rounded-3xl bg-surface/60 p-6">
              <div className="space-y-3">
                {users.map((userItem) => (
                  <div
                    key={userItem.username}
                    className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">{userItem.username}</p>
                      <p className="text-xs text-neutral-400">{userItem.role}</p>
                    </div>
                    {userItem.username !== user.username && (
                      <button
                        onClick={() => toggleUserAccount(userItem)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold ${
                          userItem.disabled ? 'bg-yellow-500/20 text-yellow-200' : 'bg-green-500/20 text-green-300'
                        }`}
                      >
                        {userItem.disabled ? 'Réactiver' : 'Désactiver'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }) {
  return (
    <label className="space-y-2 text-sm font-semibold text-neutral-200">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
      />
    </label>
  );
}
