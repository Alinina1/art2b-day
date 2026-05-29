import fs from 'node:fs/promises';
import path from 'node:path';

/** Путь к общему файлу состояния турнира */
export function getStateFilePath() {
  return path.join(process.cwd(), 'data', 'tournament-state.json');
}

export async function readStateFile(filePath = getStateFilePath()) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function writeStateFile(state, filePath = getStateFilePath()) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmp, filePath);
}

export async function deleteStateFile(filePath = getStateFilePath()) {
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return;
    }
    throw err;
  }
}
