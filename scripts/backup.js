import fsPromises from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';
import { resolveDataPath } from '../server/lib/fileStore.js';

async function backup() {
  const targetDir = path.resolve('backups');
  await fsPromises.mkdir(targetDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(targetDir, `streamv6-backup-${timestamp}.tar.gz`);
  const dataDir = resolveDataPath('');

  await new Promise((resolve, reject) => {
    const tar = spawn('tar', ['-czf', filePath, '-C', dataDir, '.']);
    tar.on('error', reject);
    tar.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`tar exited with code ${code}`));
      }
    });
  });

  console.log(`Backup created: ${filePath}`);
}

backup();
