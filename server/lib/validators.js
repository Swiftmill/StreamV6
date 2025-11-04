import { z } from 'zod';
import validator from 'validator';

const urlValidator = z.string().min(1).refine((value) => {
  if (!validator.isURL(value, { require_protocol: true })) {
    return false;
  }
  const allowedProtocols = ['http', 'https'];
  const { protocol } = new URL(value);
  return allowedProtocols.includes(protocol.replace(':', ''));
}, {
  message: 'Invalid URL'
});

export const subtitleSchema = z.object({
  lang: z.string().min(2),
  label: z.string().min(1),
  url: urlValidator
});

export const movieSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  synopsis: z.string().min(1),
  year: z.number().min(1900).max(new Date().getFullYear() + 1),
  duration: z.number().positive(),
  genres: z.array(z.string()).min(1),
  tags: z.array(z.string()).default([]),
  poster: urlValidator,
  backdrop: urlValidator.optional(),
  trailerUrl: urlValidator.optional(),
  streamUrl: urlValidator,
  subtitles: z.array(subtitleSchema).default([]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  hero: z.boolean().default(false),
  createdAt: z.string().datetime(),
  views: z.number().nonnegative().default(0)
});

export const episodeSchema = z.object({
  id: z.string().min(1),
  season: z.number().int().min(1),
  episode: z.number().int().min(1),
  title: z.string().min(1),
  synopsis: z.string().min(1),
  duration: z.number().positive(),
  streamUrl: urlValidator,
  subtitles: z.array(subtitleSchema).default([]),
  poster: urlValidator.optional(),
  published: z.boolean().default(false),
  createdAt: z.string().datetime(),
  views: z.number().nonnegative().default(0)
});

export const seasonSchema = z.object({
  seasonNumber: z.number().int().min(1),
  description: z.string().optional(),
  poster: urlValidator.optional(),
  episodes: z.array(episodeSchema)
});

export const seriesSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  synopsis: z.string().min(1),
  genres: z.array(z.string()).min(1),
  tags: z.array(z.string()).default([]),
  year: z.number().min(1900).max(new Date().getFullYear() + 1),
  poster: urlValidator,
  backdrop: urlValidator.optional(),
  createdAt: z.string().datetime(),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  hero: z.boolean().default(false),
  seasons: z.array(seasonSchema)
});

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  type: z.enum(['movies', 'series', 'mixed']),
  order: z.number().int().nonnegative(),
  system: z.boolean().default(false),
  tags: z.array(z.string()).optional()
});

export const userSchema = z.object({
  username: z.string().min(3),
  role: z.enum(['admin', 'user']),
  passHash: z.string().min(10),
  disabled: z.boolean().default(false)
});

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(6)
});

export const createUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(8),
  role: z.enum(['admin', 'user'])
});

export const updateUserSchema = z.object({
  password: z.string().min(8).optional(),
  role: z.enum(['admin', 'user']).optional(),
  disabled: z.boolean().optional()
});

export const viewEventSchema = z.object({
  contentType: z.enum(['movie', 'series']),
  id: z.string().min(1),
  episodeId: z.string().optional()
});

export function sanitizeMovie(input) {
  return movieSchema.parse(input);
}

export function sanitizeSeries(input) {
  return seriesSchema.parse(input);
}

export function sanitizeEpisode(input) {
  return episodeSchema.parse(input);
}

export function sanitizeCategory(input) {
  return categorySchema.parse(input);
}

export function sanitizeUser(input) {
  return userSchema.parse(input);
}
