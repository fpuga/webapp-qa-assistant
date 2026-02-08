import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type GhIssueOptions = {
  title: string;
  body: string;
  repoPath?: string;
};

export async function createGhIssue(options: GhIssueOptions) {
  const args = ['issue', 'create', '--title', options.title, '--body', options.body];
  
  try {
    const { stdout } = await execFileAsync('gh', args, {
      cwd: options.repoPath || process.cwd(),
    });
    return { ok: true, url: stdout.trim() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}

export async function checkGhInstalled() {
  try {
    await execFileAsync('gh', ['--version']);
    return true;
  } catch {
    return false;
  }
}
