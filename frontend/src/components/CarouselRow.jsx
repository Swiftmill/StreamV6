import { motion } from 'framer-motion';
import MediaCard from './MediaCard.jsx';

export default function CarouselRow({ title, items = [] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
      </div>
      <motion.div
        className="flex gap-4 overflow-x-auto pb-4"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {items.map((item) => (
          <MediaCard key={item.id || `${item.parentSeries?.slug}-${item.episode}`}`} item={item} />
        ))}
      </motion.div>
    </section>
  );
}
