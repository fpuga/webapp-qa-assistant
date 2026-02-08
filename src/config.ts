import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

export type AppConfig = {
  repoPath?: string;
  port?: number;
};

export function getConfigPath() {
  const dir = join(homedir(), '.qa-assist');
  return {
    dir,
    file: join(dir, 'config.json'),
  };
}

export async function loadConfig(): Promise<AppConfig> {
  const { file } = getConfigPath();
  try {
    const raw = readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function saveConfig(config: AppConfig) {
  const { dir, file } = getConfigPath();
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify(config, null, 2), 'utf8');
}