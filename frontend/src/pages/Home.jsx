import React from 'react';
import { api } from '../utils/api.js';
import Hero from '../components/Hero.jsx';
import CarouselRow from '../components/CarouselRow.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import { usePlaybackHistory } from '../hooks/usePlaybackHistory.js';

export default function HomePage({ filter }) {
  const [data, setData] = React.useState({ rows: [], hero: null });
  const [loading, setLoading] = React.useState(true);
  const { history } = usePlaybackHistory();
  const [query, setQuery] = React.useState('');
  const [year, setYear] = React.useState('');
  const [sort, setSort] = React.useState('trending');
  const [typeFilter, setTypeFilter] = React.useState('all');

  React.useEffect(() => {
    let mounted = true;
    async function fetchData() {
      setLoading(true);
      try {
        const { data: result } = await api.get('/catalog/home');
        if (!mounted) return;
        setData(result);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    if (filter === 'movies') {
      setTypeFilter('movies');
    } else if (filter === 'series') {
      setTypeFilter('series');
    } else {
      setTypeFilter('all');
    }
  }, [filter]);

  const rows = React.useMemo(() => {
    const continueItems = Object.values(history || {})
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 12);
    const baseRows = data.rows
      .filter((row) => {
        if (!filter) return true;
        if (filter === 'movies') return row.type !== 'series';
        if (filter === 'series') return row.type !== 'movies';
        if (filter === 'anime') return row.slug === 'anime';
        return true;
      })
      .map((row) =>
        row.slug === 'continue-watching'
          ? { ...row, items: continueItems }
          : row
      );
    const filteredRows = baseRows.map((row) => ({
      ...row,
      items: applyFilters(row.items, { query, year, sort, typeFilter })
    }));
    if (!baseRows.find((row) => row.slug === 'continue-watching') && continueItems.length) {
      filteredRows.unshift({
        id: 'continue-local',
        name: 'Continuer',
        slug: 'continue-watching',
        type: 'mixed',
        items: applyFilters(continueItems, { query, year, sort, typeFilter })
      });
    }
    return filteredRows.filter((row) => row.items.length > 0 || row.slug === 'continue-watching');
  }, [data.rows, history, filter, query, year, sort, typeFilter]);

  return (
    <div className="space-y-12">
      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <>
          <Hero item={data.hero} />
          <section className="rounded-3xl bg-surface/80 p-6">
            <div className="grid gap-4 md:grid-cols-4">
              <label className="space-y-2 text-sm font-semibold text-neutral-200">
                Recherche
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                  placeholder="Titre, mot-clé..."
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-neutral-200">
                Type
                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                >
                  <option value="all">Tous</option>
                  <option value="movies">Films</option>
                  <option value="series">Séries</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-semibold text-neutral-200">
                Année
                <input
                  type="number"
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                  placeholder="2024"
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-neutral-200">
                Tri
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="w-full rounded-2xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white focus:border-accent focus:outline-none"
                >
                  <option value="trending">Tendances</option>
                  <option value="views">Plus vus</option>
                  <option value="recent">Plus récents</option>
                  <option value="az">A–Z</option>
                </select>
              </label>
            </div>
          </section>
          <div className="space-y-10">
            {rows.map((row) => (
              <CarouselRow key={row.id} title={row.name} items={row.items} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function applyFilters(items, { query, year, sort, typeFilter }) {
  let results = items;
  if (typeFilter !== 'all') {
    results = results.filter((item) => {
      const inferredType = item.type || (item.seasons || item.parentSeries ? 'series' : 'movie');
      if (typeFilter === 'movies') {
        return inferredType === 'movie';
      }
      if (typeFilter === 'series') {
        return inferredType === 'series';
      }
      return true;
    });
  }
  if (query) {
    const lower = query.toLowerCase();
    results = results.filter((item) => item.title?.toLowerCase().includes(lower) || item.parentSeries?.title?.toLowerCase().includes(lower));
  }
  if (year) {
    results = results.filter((item) => (item.year || item.parentSeries?.year)?.toString() === year.toString());
  }
  if (sort === 'views') {
    results = [...results].sort((a, b) => (b.views || 0) - (a.views || 0));
  } else if (sort === 'recent') {
    results = [...results].sort((a, b) => new Date(b.createdAt || b.updatedAt || 0) - new Date(a.createdAt || a.updatedAt || 0));
  } else if (sort === 'az') {
    results = [...results].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (sort === 'trending') {
    results = [...results].sort((a, b) => trendingScore(b) - trendingScore(a));
  }
  return results;
}

function trendingScore(item) {
  const views = item.views || 0;
  const created = new Date(item.createdAt || Date.now());
  const ageDays = Math.max((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24), 1);
  return views / ageDays;
}
