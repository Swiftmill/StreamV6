import React from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api.js';
import VideoPlayer from '../components/VideoPlayer.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

function PlayerContent({ type }) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [payload, setPayload] = React.useState(null);

  React.useEffect(() => {
    let mounted = true;
    async function load() {
      if (type === 'movie') {
        const { data } = await api.get(`/catalog/movies/${id}`);
        if (!mounted) return;
        setPayload({
          title: data.movie.title,
          source: data.movie.streamUrl,
          subtitles: data.movie.subtitles,
          slug: data.movie.id,
          poster: data.movie.poster,
          next: null
        });
      } else {
        const seasonParam = Number(searchParams.get('season')) || 1;
        const episodeParam = Number(searchParams.get('episode')) || 1;
        const { data } = await api.get(`/catalog/series/${id}`);
        if (!mounted) return;
        const season = data.series.seasons.find((s) => s.seasonNumber === seasonParam) || data.series.seasons[0];
        const episode = season.episodes.find((ep) => ep.episode === episodeParam) || season.episodes[0];
        const nextEpisode = (() => {
          const idx = season.episodes.findIndex((ep) => ep.episode === episode.episode) + 1;
          if (season.episodes[idx]) return { season: season.seasonNumber, episode: season.episodes[idx].episode };
          const nextSeasonIndex = data.series.seasons.findIndex((s) => s.seasonNumber === season.seasonNumber) + 1;
          const nextSeason = data.series.seasons[nextSeasonIndex];
          return nextSeason ? { season: nextSeason.seasonNumber, episode: nextSeason.episodes[0].episode } : null;
        })();
        setPayload({
          title: `${data.series.title} · S${season.seasonNumber}E${episode.episode}`,
          source: episode.streamUrl,
          subtitles: episode.subtitles,
          series: data.series,
          episode,
          slug: data.series.slug,
          poster: episode.poster || data.series.poster,
          next: nextEpisode
        });
      }
    }
    load().catch(() => navigate('/app'));
    return () => {
      mounted = false;
    };
  }, [id, type, searchParams, navigate]);

  if (!payload) {
    return <div className="flex min-h-screen items-center justify-center bg-black text-white">Chargement...</div>;
  }

  const seasonParam = searchParams.get('season');
  const episodeParam = searchParams.get('episode');

  React.useEffect(() => {
    if (type === 'series' && payload.episode) {
      if (!seasonParam || !episodeParam) {
        setSearchParams({ season: payload.episode.season, episode: payload.episode.episode });
      }
    }
  }, [type, payload, seasonParam, episodeParam, setSearchParams]);

  const seasonQuery = seasonParam || payload.episode?.season;
  const episodeQuery = episodeParam || payload.episode?.episode;

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <div className="flex items-center justify-between px-6 py-4">
        <button onClick={() => navigate(-1)} className="rounded-full border border-white/40 px-4 py-2 text-sm">
          Retour
        </button>
        <h1 className="text-sm font-semibold uppercase tracking-wide text-neutral-300">{payload.title}</h1>
        <div />
      </div>
      <div className="flex-1 px-6 pb-10">
        <VideoPlayer
          key={`${type}-${id}-${searchParams.toString()}`}
          source={payload.source}
          subtitles={payload.subtitles}
          title={payload.title}
          contentId={
            type === 'movie'
              ? payload.slug
              : `${payload.slug}-s${seasonQuery ?? ''}e${episodeQuery ?? ''}`
          }
          type={type === 'movie' ? 'movie' : 'series'}
          viewTarget={type === 'movie' ? undefined : { id: payload.slug, episodeId: payload.episode?.id }}
          posterImage={payload.poster}
          onEnded={() => {
            if (type === 'series' && payload.next) {
              setSearchParams({ season: payload.next.season, episode: payload.next.episode });
            }
          }}
        />
      </div>
    </div>
  );
}

export default function PlayerPage() {
  const { type } = useParams();
  return (
    <ProtectedRoute>
      <PlayerContent type={type} />
    </ProtectedRoute>
  );
}
