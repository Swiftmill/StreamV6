import express from 'express';
import csrf from 'csurf';
import {
  loadMovies,
  listSeries,
  loadCategories,
  createMovie,
  updateMovie,
  deleteMovie,
  upsertSeriesEpisode,
  updateSeries,
  deleteSeries,
  upsertCategory,
  deleteCategory,
  incrementViews
} from '../lib/catalog.js';
import { canRegisterView, registerView } from '../lib/viewTracker.js';
import { viewEventSchema } from '../lib/validators.js';

const router = express.Router();
const csrfProtection = csrf({ cookie: false });

router.get('/home', async (req, res) => {
  const [movies, series, categories] = await Promise.all([
    loadMovies(),
    listSeries(),
    loadCategories()
  ]);
  const rows = buildRows({ movies, series, categories });
  res.json({ rows, hero: pickHero({ movies, series }) });
});

router.get('/movies/:id', async (req, res) => {
  const movies = await loadMovies();
  const movie = movies.find((m) => m.id === req.params.id && m.published);
  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }
  res.json({ movie, suggestions: movies.filter((m) => m.id !== movie.id && m.published).slice(0, 12) });
});

router.get('/series/:slug', async (req, res) => {
  const seriesList = await listSeries();
  const series = seriesList.find((s) => s.slug === req.params.slug && s.published);
  if (!series) {
    return res.status(404).json({ error: 'Series not found' });
  }
  res.json({
    series,
    suggestions: seriesList.filter((s) => s.slug !== series.slug && s.published).slice(0, 12)
  });
});

router.post('/views', csrfProtection, async (req, res) => {
  try {
    const { contentType, id, episodeId } = viewEventSchema.parse(req.body);
    if (!req.session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const trackerKey = `${contentType}:${id}${episodeId ? `:${episodeId}` : ''}`;
    if (!canRegisterView(req.session, trackerKey)) {
      return res.status(429).json({ error: 'View already counted in the last 24h' });
    }
    const data = await incrementViews({ type: contentType, id, episodeId });
    registerView(req.session, trackerKey);
    res.json({ data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.use((req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
});

router.get('/movies', async (_req, res) => {
  const movies = await loadMovies();
  res.json({ movies });
});

router.post('/movies', csrfProtection, async (req, res) => {
  try {
    const movie = await createMovie(req.body, req.session.user.username);
    res.status(201).json({ movie });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/movies/:id', csrfProtection, async (req, res) => {
  try {
    const movie = await updateMovie(req.params.id, req.body, req.session.user.username);
    res.json({ movie });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/movies/:id', csrfProtection, async (req, res) => {
  try {
    await deleteMovie(req.params.id, req.session.user.username);
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/series', async (_req, res) => {
  const series = await listSeries();
  res.json({ series });
});

router.post('/series/:name/episodes', csrfProtection, async (req, res) => {
  try {
    const series = await upsertSeriesEpisode(req.params.name, req.body, req.session.user.username);
    res.status(201).json({ series });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/series/:slug', csrfProtection, async (req, res) => {
  try {
    const series = await updateSeries(req.params.slug, req.body, req.session.user.username);
    res.json({ series });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/series/:slug', csrfProtection, async (req, res) => {
  try {
    await deleteSeries(req.params.slug, req.session.user.username);
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/categories', async (_req, res) => {
  const categories = await loadCategories();
  res.json({ categories });
});

router.post('/categories', csrfProtection, async (req, res) => {
  try {
    const category = await upsertCategory(req.body, req.session.user.username);
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/categories/:id', csrfProtection, async (req, res) => {
  try {
    await deleteCategory(req.params.id, req.session.user.username);
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

function buildRows({ movies, series, categories }) {
  const publishedMovies = movies.filter((m) => m.published);
  const publishedSeries = series.filter((s) => s.published);
  const rows = categories.map((category) => {
    let items = [];
    if (category.slug === 'continue-watching') {
      items = []; // will be filled client-side via history
    } else if (category.slug === 'most-viewed') {
      items = [...publishedMovies, ...flattenSeriesEpisodes(publishedSeries)]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 20);
    } else if (category.slug === 'new-releases') {
      items = [...publishedMovies, ...flattenSeriesEpisodes(publishedSeries)]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 20);
    } else if (category.slug === 'trending') {
      items = [...publishedMovies, ...flattenSeriesEpisodes(publishedSeries)]
        .sort((a, b) => (b.views || 0) / ageInDays(b.createdAt) - (a.views || 0) / ageInDays(a.createdAt))
        .slice(0, 20);
    } else {
      const isSeries = category.type === 'series';
      const isMovies = category.type === 'movies';
      if (!isSeries) {
        items.push(
          ...publishedMovies
            .filter((m) => matchesCategory(m, category))
            .map((movie) => ({ ...movie, type: 'movie' }))
        );
      }
      if (!isMovies) {
        items.push(
          ...publishedSeries
            .filter((s) => matchesCategory(s, category))
            .map((serie) => ({ ...serie, type: 'series' }))
        );
      }
    }
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      type: category.type,
      items
    };
  });
  return rows;
}

function matchesCategory(item, category) {
  if (category.slug === 'tendances' || category.slug === 'trending') {
    return true;
  }
  if (!category.tags) return true;
  return category.tags.some((tag) => (item.genres || []).includes(tag) || (item.tags || []).includes(tag));
}

function flattenSeriesEpisodes(seriesList) {
  return seriesList.flatMap((series) =>
    series.seasons.flatMap((season) =>
      season.episodes.map((episode) => ({
        ...episode,
        parentSeries: { slug: series.slug, title: series.title, poster: series.poster },
        type: 'series'
      }))
    )
  );
}

function ageInDays(date) {
  const diff = Date.now() - new Date(date).getTime();
  return Math.max(diff / (1000 * 60 * 60 * 24), 1);
}

function pickHero({ movies, series }) {
  const heroCandidates = [
    ...movies.filter((m) => m.hero && m.published),
    ...series.filter((s) => s.hero && s.published)
  ];
  if (heroCandidates.length > 0) {
    return heroCandidates[Math.floor(Math.random() * heroCandidates.length)];
  }
  const fallback = [...movies.filter((m) => m.published), ...series.filter((s) => s.published)];
  return fallback[Math.floor(Math.random() * fallback.length)] || null;
}

export default router;
