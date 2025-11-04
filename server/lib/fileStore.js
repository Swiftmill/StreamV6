import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import lockfile from 'proper-lockfile';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function readJson(filePath, fallback) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      if (fallback !== undefined) {
        await writeJson(filePath, fallback);
        return fallback;
      }
      throw err;
    }
    throw err;
  }
}

export async function writeJson(filePath, data) {
  await ensureDir(path.dirname(filePath));
  const tempPath = `${filePath}.tmp-${Date.now()}`;
  const release = await lock(filePath);
  try {
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tempPath, filePath);
  } finally {
    await fs.rm(tempPath, { force: true });
    await release();
  }
}

async function lock(filePath) {
  await ensureDir(path.dirname(filePath));
  try {
    const release = await lockfile.lock(filePath, {
      retries: {
        retries: 5,
        factor: 1.5,
        minTimeout: 50,
        maxTimeout: 200
      },
      stale: 5000
    });
    return release;
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(filePath, JSON.stringify(null), 'utf8');
      return lock(filePath);
    }
    throw err;
  }
}

export function resolveDataPath(relativePath) {
  return path.resolve(__dirname, '../../data', relativePath);
}

export async function appendFile(filePath, content) {
  await ensureDir(path.dirname(filePath));
  await fs.appendFile(filePath, content, 'utf8');
}
