import path from 'path';
import slugify from 'slugify';
import { nanoid } from 'nanoid';
import { readJson, writeJson, resolveDataPath, ensureDir } from './fileStore.js';
import { sanitizeMovie, sanitizeSeries, sanitizeCategory, episodeSchema } from './validators.js';
import { logAudit } from './audit.js';

const MOVIES_FILE = resolveDataPath('catalog/movies.json');
const CATEGORIES_FILE = resolveDataPath('catalog/categories.json');
const SERIES_DIR = resolveDataPath('catalog/series');

export async function loadMovies() {
  return readJson(MOVIES_FILE, []);
}

export async function saveMovies(movies) {
  await writeJson(MOVIES_FILE, movies);
}

export async function loadCategories() {
  return readJson(CATEGORIES_FILE, []);
}

export async function saveCategories(categories) {
  await writeJson(CATEGORIES_FILE, categories);
}

export async function loadSeries(slug) {
  const file = path.join(SERIES_DIR, `${slug}.json`);
  return readJson(file, null);
}

export async function saveSeries(series) {
  const file = path.join(SERIES_DIR, `${series.slug}.json`);
  await writeJson(file, series);
}

export async function listSeries() {
  await ensureDir(SERIES_DIR);
  const dir = await readDirSafe(SERIES_DIR);
  const results = [];
  for (const filename of dir) {
    if (!filename.endsWith('.json')) continue;
    const data = await loadSeries(filename.replace('.json', ''));
    if (data) {
      results.push(data);
    }
  }
  return results;
}

async function readDirSafe(dir) {
  try {
    return await (await import('fs/promises')).readdir(dir);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await ensureDir(dir);
      return [];
    }
    throw err;
  }
}

export async function createMovie(payload, actor) {
  const movie = sanitizeMovie({
    ...payload,
    id: payload.id || nanoid(),
    createdAt: payload.createdAt || new Date().toISOString(),
    views: payload.views ?? 0
  });
  const movies = await loadMovies();
  if (movies.some((m) => m.id === movie.id)) {
    throw new Error('Movie id already exists');
  }
  movies.push(movie);
  await saveMovies(movies);
  await logAudit({ actor, action: 'movie.create', target: movie.id, details: movie });
  return movie;
}

export async function updateMovie(id, payload, actor) {
  const movies = await loadMovies();
  const index = movies.findIndex((m) => m.id === id);
  if (index === -1) {
    throw new Error('Movie not found');
  }
  const updated = sanitizeMovie({
    ...movies[index],
    ...payload,
    id,
    createdAt: movies[index].createdAt,
    views: payload.views ?? movies[index].views
  });
  movies[index] = updated;
  await saveMovies(movies);
  await logAudit({ actor, action: 'movie.update', target: id, details: payload });
  return updated;
}

export async function deleteMovie(id, actor) {
  const movies = await loadMovies();
  const index = movies.findIndex((m) => m.id === id);
  if (index === -1) {
    throw new Error('Movie not found');
  }
  const [removed] = movies.splice(index, 1);
  await saveMovies(movies);
  await logAudit({ actor, action: 'movie.delete', target: id, details: removed });
}

export async function upsertSeriesEpisode(seriesName, episodePayload, actor) {
  const slug = slugify(seriesName, { lower: true, strict: true });
  let series = await loadSeries(slug);
  if (!series) {
    const created = sanitizeSeries({
      slug,
      title: seriesName,
      synopsis: episodePayload.seriesSynopsis || 'Synopsis à venir',
      genres: episodePayload.genres || ['Drama'],
      tags: episodePayload.tags || [],
      year: episodePayload.year || new Date().getFullYear(),
      poster: episodePayload.poster,
      backdrop: episodePayload.backdrop || episodePayload.poster,
      createdAt: new Date().toISOString(),
      published: episodePayload.published ?? true,
      featured: false,
      hero: false,
      seasons: []
    });
    series = created;
  }
  const episode = episodeSchema.parse({
    id: episodePayload.id || nanoid(),
    season: episodePayload.season,
    episode: episodePayload.episode,
    title: episodePayload.title,
    synopsis: episodePayload.synopsis,
    duration: episodePayload.duration,
    streamUrl: episodePayload.streamUrl,
    subtitles: episodePayload.subtitles || [],
    poster: episodePayload.poster,
    published: episodePayload.published ?? true,
    createdAt: episodePayload.createdAt || new Date().toISOString(),
    views: episodePayload.views ?? 0
  });
  const seasons = series.seasons || [];
  let season = seasons.find((s) => s.seasonNumber === episode.season);
  if (!season) {
    season = { seasonNumber: episode.season, description: '', episodes: [] };
    seasons.push(season);
  }
  const existingIndex = season.episodes.findIndex((ep) => ep.episode === episode.episode);
  if (existingIndex >= 0) {
    season.episodes[existingIndex] = {
      ...season.episodes[existingIndex],
      ...episode,
      createdAt: season.episodes[existingIndex].createdAt
    };
  } else {
    season.episodes.push(episode);
  }
  season.episodes.sort((a, b) => a.episode - b.episode);
  seasons.sort((a, b) => a.seasonNumber - b.seasonNumber);
  const sanitized = sanitizeSeries({ ...series, seasons });
  await saveSeries(sanitized);
  await logAudit({
    actor,
    action: existingIndex >= 0 ? 'series.episode.update' : 'series.episode.create',
    target: `${slug}-s${episode.season}e${episode.episode}`,
    details: episode
  });
  return sanitized;
}

export async function updateSeries(slug, payload, actor) {
  const existing = await loadSeries(slug);
  if (!existing) {
    throw new Error('Series not found');
  }
  const sanitized = sanitizeSeries({
    ...existing,
    ...payload,
    slug,
    createdAt: existing.createdAt
  });
  await saveSeries(sanitized);
  await logAudit({ actor, action: 'series.update', target: slug, details: payload });
  return sanitized;
}

export async function deleteSeries(slug, actor) {
  const file = path.join(SERIES_DIR, `${slug}.json`);
  try {
    await (await import('fs/promises')).unlink(file);
    await logAudit({ actor, action: 'series.delete', target: slug, details: {} });
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error('Series not found');
    }
    throw err;
  }
}

export async function upsertCategory(payload, actor) {
  const categories = await loadCategories();
  const exists = categories.findIndex((c) => c.id === payload.id);
  const category = sanitizeCategory({
    ...payload,
    id: payload.id || nanoid(),
    order: payload.order ?? categories.length
  });
  if (exists >= 0) {
    categories[exists] = category;
  } else {
    categories.push(category);
  }
  categories.sort((a, b) => a.order - b.order);
  await saveCategories(categories);
  await logAudit({ actor, action: exists >= 0 ? 'category.update' : 'category.create', target: category.id, details: category });
  return category;
}

export async function deleteCategory(id, actor) {
  const categories = await loadCategories();
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new Error('Category not found');
  }
  const [removed] = categories.splice(index, 1);
  await saveCategories(categories);
  await logAudit({ actor, action: 'category.delete', target: id, details: removed });
}

export async function incrementViews({ type, id, episodeId }) {
  if (type === 'movie') {
    const movies = await loadMovies();
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new Error('Movie not found');
    }
    movies[index].views = (movies[index].views || 0) + 1;
    await saveMovies(movies);
    return movies[index];
  }
  if (type === 'series') {
    const series = await loadSeries(id);
    if (!series) {
      throw new Error('Series not found');
    }
    let updated = false;
    if (episodeId) {
      for (const season of series.seasons) {
        for (const episode of season.episodes) {
          if (episode.id === episodeId) {
            episode.views = (episode.views || 0) + 1;
            updated = true;
          }
        }
      }
    }
    if (!updated) {
      series.views = (series.views || 0) + 1;
    }
    await saveSeries(series);
    return series;
  }
  throw new Error('Unknown type');
}
