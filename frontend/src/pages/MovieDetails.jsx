import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import VideoPlayer from '../components/VideoPlayer.jsx';
import CarouselRow from '../components/CarouselRow.jsx';

export default function MovieDetailsPage() {
  const { movieId } = useParams();
  const [movie, setMovie] = React.useState(null);
  const [suggestions, setSuggestions] = React.useState([]);

  React.useEffect(() => {
    let mounted = true;
    async function load() {
      const { data } = await api.get(`/catalog/movies/${movieId}`);
      if (!mounted) return;
      setMovie(data.movie);
      setSuggestions(data.suggestions);
    }
    load().catch(() => {});
    return () => {
      mounted = false;
    };
  }, [movieId]);

  if (!movie) {
    return <div className="text-neutral-400">Chargement...</div>;
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <VideoPlayer
          source={movie.streamUrl}
          subtitles={movie.subtitles}
          title={movie.title}
          contentId={movie.id}
          type="movie"
          posterImage={movie.poster}
        />
        <aside className="space-y-4 rounded-3xl bg-surface/80 p-6">
          <h1 className="text-3xl font-bold text-white">{movie.title}</h1>
          <p className="text-sm text-neutral-300">{movie.synopsis}</p>
          <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
            <span className="rounded-full bg-neutral-800 px-3 py-1">{movie.year}</span>
            <span className="rounded-full bg-neutral-800 px-3 py-1">{movie.duration} min</span>
            {movie.genres.map((genre) => (
              <span key={genre} className="rounded-full bg-neutral-800 px-3 py-1">
                {genre}
              </span>
            ))}
          </div>
          <Link
            to={`/watch/movie/${movie.id}`}
            className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent/90"
          >
            Ouvrir le lecteur dédié
          </Link>
        </aside>
      </div>
      <CarouselRow title="Vous aimerez aussi" items={suggestions} />
    </div>
  );
}
