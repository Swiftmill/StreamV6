import { appendFile, resolveDataPath } from './fileStore.js';

export async function logAudit({ actor, action, target, details }) {
  const entry = {
    timestamp: new Date().toISOString(),
    actor,
    action,
    target,
    details
  };
  const line = `${JSON.stringify(entry)}\n`;
  const filePath = resolveDataPath('audit.log');
  await appendFile(filePath, line);
}
