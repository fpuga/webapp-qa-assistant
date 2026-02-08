import { program } from 'commander';
import { runDaemon } from './daemon/server.js';
import { loadConfig, saveConfig } from './config.js';

export async function run() {
  program
    .name('qa-assist')
    .description('CLI for WebApp QA Assistant')
    .version('0.1.0');

  program
    .command('daemon')
    .description('Start the local daemon server')
    .option('-p, --port <number>', 'Port to listen on')
    .action(async (options) => {
      const config = await loadConfig();
      const port = parseInt(options.port || config.port || '8787', 10);
      await runDaemon({ port });
    });

  program
    .command('report')
    .description('Report an issue (manual CLI entry)')
    .requiredOption('-t, --title <string>', 'Issue title')
    .option('-d, --description <string>', 'Issue description')
    .option('-e, --effort <string>', 'Effort (low, medium, high, auto)', 'auto')
    .option('-v, --value <string>', 'Value (low, medium, high, auto)', 'auto')
    .option('--type <string>', 'Type (bug, feature, question, auto)', 'auto')
    .action(async (options) => {
      console.log('Reporting issue:', options);
      // TODO: Implement reporting logic (sending to daemon or direct)
    });

  program
    .command('config')
    .description('Configure the tool')
    .option('--repo <path>', 'Local path to the target repository')
    .action(async (options) => {
       const config = await loadConfig();
       if (options.repo) {
         config.repoPath = options.repo;
         await saveConfig(config);
         console.log(`Repository path set to: ${config.repoPath}`);
       } else {
         console.log('Current config:', config);
       }
    });

  await program.parseAsync(process.argv);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
