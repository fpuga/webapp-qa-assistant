import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  manifest: {
    name: 'WebApp QA Assistant',
    description: 'Help QA and dev teams improve web applications.',
    permissions: ['sidePanel', 'tabs', 'activeTab', 'storage', 'scripting'],
    host_permissions: ['<all_urls>', 'http://127.0.0.1:8787/*'],
    action: {
      default_title: 'Open QA Assistant',
    },
    side_panel: {
      default_path: 'entrypoints/sidepanel/index.html',
    },
  },
});
