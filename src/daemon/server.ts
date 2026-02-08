import http from 'node:http';
import { loadConfig } from '../config.js';
import { createGhIssue } from '../gh.js';
import { getLLMProvider } from '../llm/provider.js';
import { processReport } from './reporter.js';

export type DaemonOptions = {
  port: number;
};

async function readBody(req: http.IncomingMessage): Promise<string> {
  const chunks: any[] = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString();
}

export async function runDaemon(options: DaemonOptions) {
  const host = '127.0.0.1';
  const server = http.createServer((req, res) => {
    void (async () => {
      const url = new URL(req.url ?? '/', `http://${host}:${options.port}`);
      
      // CORS headers
      const origin = req.headers.origin;
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
      }

      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (req.method === 'GET' && url.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, version: '0.1.0' }));
        return;
      }

      if (req.method === 'GET' && url.pathname === '/v1/ping') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      if (req.method === 'POST' && url.pathname === '/v1/report') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        });

        const sendEvent = (event: string, data: any) => {
          res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };

        try {
          const body = await readBody(req);
          const rawData = JSON.parse(body);
          const config = await loadConfig();
          const llm = getLLMProvider(process.env);

          sendEvent('status', { message: 'Analyzing report with LLM...' });
          const processed = await processReport(rawData, llm);

          sendEvent('status', { message: 'Creating GitHub issue...' });
          const issueBody = `
## Description
${processed.description || 'No description provided.'}

## Context
- **URL:** ${processed.url || 'N/A'}
- **Page Title:** ${processed.pageTitle || 'N/A'}
- **Type:** ${processed.type}
- **Effort:** ${processed.effort}
- **Value:** ${processed.value}

${processed.logs && processed.logs.length > 0 ? `## Console Logs\n\`\`\`json\n${JSON.stringify(processed.logs.slice(-20), null, 2)}\n\`\`\`` : ''}

${processed.fixSuggestions ? `## Fix Suggestions\n${processed.fixSuggestions}` : ''}
          `;

          const result = await createGhIssue({
            title: processed.title,
            body: issueBody,
            repoPath: config.repoPath,
          });

          if (result.ok) {
            sendEvent('done', { url: result.url });
          } else {
            sendEvent('error', { message: result.error });
          }
        } catch (error) {
          sendEvent('error', { message: String(error) });
        } finally {
          res.end();
        }
        return;
      }

      // Default 404
      res.writeHead(404);
      res.end('Not Found');
    })();
  });

  server.listen(options.port, host, () => {
    console.log(`Daemon listening on http://${host}:${options.port}`);
  });
}
