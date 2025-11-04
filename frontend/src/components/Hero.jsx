import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Hero({ item }) {
  if (!item) return null;
  const isSeries = Boolean(item.seasons);
  const to = isSeries ? `/title/series/${item.slug}` : `/title/movies/${item.id}`;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-surface/70 shadow-2xl">
      <div className="absolute inset-0">
        <img
          src={item.backdrop || item.poster}
          alt={item.title}
          className="h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      </div>
      <div className="relative z-10 flex flex-col gap-6 px-8 py-16 lg:px-16 lg:py-24">
        <motion.h1
          className="max-w-3xl text-4xl font-bold text-white md:text-5xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {item.title}
        </motion.h1>
        <motion.p
          className="max-w-xl text-lg text-neutral-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          {item.synopsis}
        </motion.p>
        <motion.div className="flex gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Link
            to={to}
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-lg transition hover:bg-neutral-200"
          >
            Regarder
          </Link>
          <Link
            to={to}
            className="rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
          >
            Détails
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
