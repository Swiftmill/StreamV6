import { resolveDataPath, readJson } from '../server/lib/fileStore.js';
import { movieSchema, categorySchema, seriesSchema } from '../server/lib/validators.js';
import fs from 'fs/promises';

async function lint() {
  const errors = [];
  try {
    const movies = await readJson(resolveDataPath('catalog/movies.json'), []);
    movies.forEach((movie, index) => {
      try {
        movieSchema.parse(movie);
      } catch (err) {
        errors.push(`Movie[${index}] invalid: ${err}`);
      }
    });
  } catch (err) {
    errors.push(`Failed to read movies: ${err.message}`);
  }

  try {
    const categories = await readJson(resolveDataPath('catalog/categories.json'), []);
    categories.forEach((category, index) => {
      try {
        categorySchema.parse(category);
      } catch (err) {
        errors.push(`Category[${index}] invalid: ${err}`);
      }
    });
  } catch (err) {
    errors.push(`Failed to read categories: ${err.message}`);
  }

  try {
    const seriesDir = resolveDataPath('catalog/series');
    const files = await fs.readdir(seriesDir);
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      const data = await readJson(`${seriesDir}/${file}`, null);
      try {
        seriesSchema.parse(data);
      } catch (err) {
        errors.push(`Series ${file} invalid: ${err}`);
      }
    }
  } catch (err) {
    errors.push(`Failed to read series: ${err.message}`);
  }

  if (errors.length > 0) {
    console.error('Catalog validation failed');
    errors.forEach((error) => console.error(` - ${error}`));
    process.exitCode = 1;
  } else {
    console.log('Catalog validation passed');
  }
}

lint();
