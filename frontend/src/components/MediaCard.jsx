import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function MediaCard({ item }) {
  const isEpisode = Boolean(item.parentSeries);
  const isSeries = Boolean(item.seasons);
  const link = isSeries
    ? `/title/series/${item.slug}`
    : isEpisode
    ? `/title/series/${item.parentSeries.slug}?season=${item.season}&episode=${item.episode}`
    : `/title/movies/${item.id}`;
  const title = isEpisode ? `${item.parentSeries.title} · Ép ${item.episode}` : item.title;
  const poster = item.poster || item.parentSeries?.poster;

  return (
    <motion.article
      className="relative w-40 shrink-0 overflow-hidden rounded-2xl bg-surface/60 shadow-xl transition hover:scale-105"
      whileHover={{ y: -6 }}
    >
      <Link to={link} className="group block h-full">
        <div className="relative h-56 overflow-hidden">
          {poster ? (
            <img
              src={poster}
              alt={title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900 text-xs text-neutral-400">
              Aperçu
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-60" />
        </div>
        <div className="space-y-2 px-3 pb-4 pt-3">
          <h3 className="text-sm font-semibold text-white line-clamp-2">{title}</h3>
          {item.genres && <p className="text-xs text-muted line-clamp-1">{item.genres.join(', ')}</p>}
          {item.type && (
            <span className="inline-flex items-center rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-neutral-400">
              {item.type}
            </span>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
