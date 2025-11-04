import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api.js';
import VideoPlayer from '../components/VideoPlayer.jsx';
import CarouselRow from '../components/CarouselRow.jsx';

function findEpisode(series, seasonNumber, episodeNumber) {
  const season = series.seasons.find((s) => s.seasonNumber === seasonNumber) || series.seasons[0];
  const episode = season.episodes.find((ep) => ep.episode === episodeNumber) || season.episodes[0];
  return { season, episode };
}

export default function SeriesDetailsPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [series, setSeries] = React.useState(null);
  const [suggestions, setSuggestions] = React.useState([]);

  React.useEffect(() => {
    let mounted = true;
    async function load() {
      const { data } = await api.get(`/catalog/series/${slug}`);
      if (!mounted) return;
      setSeries(data.series);
      setSuggestions(data.suggestions);
    }
    load().catch(() => {});
    return () => {
      mounted = false;
    };
  }, [slug]);

  const selectedSeason = Number(searchParams.get('season')) || series?.seasons[0]?.seasonNumber || 1;
  const selectedEpisode = Number(searchParams.get('episode')) || series?.seasons[0]?.episodes[0]?.episode || 1;

  if (!series) {
    return <div className="text-neutral-400">Chargement...</div>;
  }

  const { season, episode } = findEpisode(series, selectedSeason, selectedEpisode);

  const nextEpisode = (() => {
    const seasonEpisodes = season.episodes;
    const nextIndex = seasonEpisodes.findIndex((ep) => ep.episode === episode.episode) + 1;
    if (seasonEpisodes[nextIndex]) {
      return seasonEpisodes[nextIndex];
    }
    const nextSeasonIndex = series.seasons.findIndex((s) => s.seasonNumber === season.seasonNumber) + 1;
    const nextSeason = series.seasons[nextSeasonIndex];
    return nextSeason ? nextSeason.episodes[0] : null;
  })();

  function handleEpisodeChange(targetSeason, targetEpisode) {
    setSearchParams({ season: targetSeason, episode: targetEpisode });
  }

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <VideoPlayer
          key={`${season.seasonNumber}-${episode.episode}`}
          source={episode.streamUrl}
          subtitles={episode.subtitles}
          title={`${series.title} · S${season.seasonNumber}E${episode.episode}`}
          contentId={`${series.slug}-s${season.seasonNumber}e${episode.episode}`}
          type="series"
          viewTarget={{ id: series.slug, episodeId: episode.id }}
          posterImage={episode.poster || series.poster}
          onEnded={() => {
            if (nextEpisode) {
              handleEpisodeChange(nextEpisode.season, nextEpisode.episode);
            }
          }}
        />
        <aside className="space-y-4 rounded-3xl bg-surface/80 p-6">
          <h1 className="text-3xl font-bold text-white">{series.title}</h1>
          <p className="text-sm text-neutral-300">{episode.synopsis}</p>
          <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
            <span className="rounded-full bg-neutral-800 px-3 py-1">S{season.seasonNumber} · Ép {episode.episode}</span>
            <span className="rounded-full bg-neutral-800 px-3 py-1">{episode.duration} min</span>
          </div>
          {nextEpisode && (
            <button
              type="button"
              onClick={() => handleEpisodeChange(nextEpisode.season, nextEpisode.episode)}
              className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent/90"
            >
              Épisode suivant
            </button>
          )}
        </aside>
      </div>

      <div className="rounded-3xl bg-surface/80 p-6">
        <h2 className="mb-6 text-xl font-semibold text-white">Saisons & épisodes</h2>
        <div className="space-y-4">
          {series.seasons.map((seasonItem) => (
            <div key={seasonItem.seasonNumber} className="space-y-3">
              <h3 className="text-lg font-semibold text-neutral-100">Saison {seasonItem.seasonNumber}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {seasonItem.episodes.map((ep) => (
                  <button
                    key={ep.id}
                    onClick={() => handleEpisodeChange(seasonItem.seasonNumber, ep.episode)}
                    className={`flex items-center gap-4 rounded-2xl border px-4 py-3 text-left transition ${
                      ep.episode === episode.episode && seasonItem.seasonNumber === season.seasonNumber
                        ? 'border-accent bg-accent/10'
                        : 'border-transparent bg-neutral-900/60 hover:border-accent/60'
                    }`}
                  >
                    <img
                      src={ep.poster || series.poster}
                      alt={ep.title}
                      className="h-16 w-24 rounded-xl object-cover"
                    />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">
                        Épisode {ep.episode} · {ep.title}
                      </p>
                      <p className="text-xs text-neutral-400 line-clamp-2">{ep.synopsis}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <CarouselRow title="Séries similaires" items={suggestions} />
      <Link
        to={`/watch/series/${series.slug}?season=${season.seasonNumber}&episode=${episode.episode}`}
        className="inline-flex items-center justify-center rounded-full border border-accent px-6 py-3 text-sm font-semibold text-accent transition hover:bg-accent hover:text-white"
      >
        Ouvrir le lecteur dédié
      </Link>
    </div>
  );
}
