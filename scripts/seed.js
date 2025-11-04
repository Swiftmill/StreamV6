import fs from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';

const DATA_ROOT = path.resolve('data');

async function ensureDir(target) {
  await fs.mkdir(target, { recursive: true });
}

async function writeJson(relativePath, data) {
  const filePath = path.join(DATA_ROOT, relativePath);
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

const movies = [
  {
    id: 'movie-dune',
    title: 'Dune',
    synopsis: 'Paul Atréides doit se rendre sur la planète Arrakis.',
    year: 2021,
    duration: 155,
    genres: ['Science Fiction'],
    tags: ['Action', 'Aventure'],
    poster: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/uhtFyhJo9GwMyLA6NrQLmx9zCqL.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=8g18jFHCLXk',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    subtitles: [
      { lang: 'en', label: 'English', url: 'https://bitdash-a.akamaihd.net/content/sintel/subtitles/subtitles_en.vtt' }
    ],
    published: true,
    featured: true,
    hero: true,
    createdAt: '2023-10-01T00:00:00.000Z',
    views: 240
  },
  {
    id: 'movie-blade-runner-2049',
    title: 'Blade Runner 2049',
    synopsis: 'Un jeune blade runner découvre un secret enfoui depuis longtemps.',
    year: 2017,
    duration: 164,
    genres: ['Science Fiction'],
    tags: ['Cyberpunk'],
    poster: 'https://image.tmdb.org/t/p/w500/aMpyrCizvSdc0UIMblJ1srVgAEF.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/9n2tJBplPzgSgGg0FRjRQ9l8o5i.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=gCcx85zbxz4',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-11-10T00:00:00.000Z',
    views: 120
  },
  {
    id: 'movie-spiderverse',
    title: 'Spider-Man: New Generation',
    synopsis: 'Miles Morales devient Spider-Man et rencontre des versions parallèles.',
    year: 2018,
    duration: 117,
    genres: ['Animation', 'Action'],
    tags: ['Super-héros'],
    poster: 'https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/2lBOQK06tltt8SQaswgb8d657Mv.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    subtitles: [],
    published: true,
    featured: true,
    hero: false,
    createdAt: '2023-11-15T00:00:00.000Z',
    views: 310
  },
  {
    id: 'movie-arrival',
    title: 'Premier Contact',
    synopsis: 'Une linguiste est recrutée pour communiquer avec des extraterrestres.',
    year: 2016,
    duration: 116,
    genres: ['Science Fiction'],
    tags: ['Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/yIZ1xendyqKvY3FGeeUYUd5X9Mm.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/6eW8s23Y0uDl8oTiFIkou7f0MIC.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-11-20T00:00:00.000Z',
    views: 90
  },
  {
    id: 'movie-la-haut',
    title: 'Là-Haut',
    synopsis: 'Carl et Russell embarquent pour une aventure dans la jungle sud-américaine.',
    year: 2009,
    duration: 96,
    genres: ['Animation', 'Famille'],
    tags: ['Aventure'],
    poster: 'https://image.tmdb.org/t/p/w500/9oQ3t9beZOfwoRVnK1zK1w0AYwB.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/9QusGjxcYvfPD1THg6oW3RLeNn7.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTI.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-11-25T00:00:00.000Z',
    views: 65
  },
  {
    id: 'movie-suzume',
    title: 'Suzume',
    synopsis: 'Une jeune fille aide un mystérieux voyageur à fermer des portes qui déclenchent des catastrophes.',
    year: 2022,
    duration: 122,
    genres: ['Animation', 'Fantastique'],
    tags: ['Anime'],
    poster: 'https://image.tmdb.org/t/p/w500/ybLyVwBEm90ijMiWQ07dpcE1R1r.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/6b7swgQ4ZC7qdt9D8MyuKrruJKT.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-12-01T00:00:00.000Z',
    views: 45
  },
  {
    id: 'movie-your-name',
    title: 'Your Name',
    synopsis: 'Deux adolescents échangent mystérieusement leurs corps.',
    year: 2016,
    duration: 107,
    genres: ['Animation', 'Romance'],
    tags: ['Anime'],
    poster: 'https://image.tmdb.org/t/p/w500/q719jXXEzOoYaps6babgKnONONX.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/7WJjFviFBffEJvkAms4uWwbcVUk.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-12-02T00:00:00.000Z',
    views: 70
  },
  {
    id: 'movie-oldboy',
    title: 'Oldboy',
    synopsis: 'Un homme emprisonné pendant 15 ans cherche à se venger.',
    year: 2003,
    duration: 120,
    genres: ['Thriller'],
    tags: ['Corée'],
    poster: 'https://image.tmdb.org/t/p/w500/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/oyK8KfDdyEiobUuVJl9V7f3ElhM.jpg',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    subtitles: [],
    published: true,
    featured: false,
    hero: false,
    createdAt: '2023-12-03T00:00:00.000Z',
    views: 110
  }
];

const series = [
  {
    slug: 'arcane',
    title: 'Arcane',
    synopsis: 'Deux sœurs se retrouvent dans un conflit alimenté par la magie.',
    genres: ['Animation', 'Action'],
    tags: ['League of Legends'],
    year: 2021,
    poster: 'https://image.tmdb.org/t/p/w500/kMMWv0YB2nq8J0uQv0UP95Fz9O2.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/dF2hYLRh3SeDsICoV43vAo9gE9V.jpg',
    createdAt: '2023-11-01T00:00:00.000Z',
    published: true,
    featured: true,
    hero: false,
    seasons: [createSeason(1, 'Les débuts de Vi et Powder.'), createSeason(2, 'Nouvelles alliances')]
  },
  {
    slug: 'the-last-of-us',
    title: 'The Last of Us',
    synopsis: 'Joel et Ellie traversent une Amérique dévastée par un champignon mutant.',
    genres: ['Drame', 'Post-Apo'],
    tags: ['Survie'],
    year: 2023,
    poster: 'https://image.tmdb.org/t/p/w500/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/wiE9doxiLwq3WCGamDIOb2PqBqc.jpg',
    createdAt: '2023-11-05T00:00:00.000Z',
    published: true,
    featured: true,
    hero: true,
    seasons: [createSeason(1, 'Le voyage commence'), createSeason(2, 'Vers l’ouest')]
  }
];

const categories = [
  { id: 'cat-continue', name: 'Continuer', slug: 'continue-watching', type: 'mixed', order: 0, system: true },
  { id: 'cat-trending', name: 'Tendances', slug: 'trending', type: 'mixed', order: 1, system: true },
  { id: 'cat-most', name: 'Les plus vus', slug: 'most-viewed', type: 'mixed', order: 2, system: true },
  { id: 'cat-new', name: 'Nouveautés', slug: 'new-releases', type: 'mixed', order: 3, system: true },
  { id: 'cat-anime', name: 'Anime', slug: 'anime', type: 'mixed', order: 4, system: false, tags: ['Animation', 'Anime'] },
  { id: 'cat-action', name: 'Action', slug: 'action', type: 'mixed', order: 5, system: false, tags: ['Action'] }
];

function createSeason(seasonNumber, description) {
  const episodes = Array.from({ length: 6 }).map((_, index) => {
    const episodeNumber = index + 1;
    return {
      id: `${seasonNumber}-${episodeNumber}-${randomBytes(3).toString('hex')}`,
      season: seasonNumber,
      episode: episodeNumber,
      title: `Épisode ${episodeNumber}`,
      synopsis: `Résumé de l\'épisode ${episodeNumber}.`,
      duration: 45,
      streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      subtitles: [],
      poster: 'https://image.tmdb.org/t/p/w500/dF2hYLRh3SeDsICoV43vAo9gE9V.jpg',
      published: true,
      createdAt: new Date(Date.now() - episodeNumber * 86400000).toISOString(),
      views: Math.floor(Math.random() * 200)
    };
  });
  return { seasonNumber, description, episodes };
}

async function run() {
  await ensureDir(path.join(DATA_ROOT, 'catalog/series'));
  await writeJson('catalog/movies.json', movies);
  await writeJson('catalog/categories.json', categories);
  for (const serie of series) {
    await writeJson(`catalog/series/${serie.slug}.json`, serie);
  }
  console.log('Seed completed');
}

run();
