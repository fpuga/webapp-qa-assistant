# WebApp QA Assistant

> [!WARNING]
> **Proof of Concept:** This project is a live-coded prototype in a very early stage. It is not suitable for production use and is intended for demonstration and development purposes only.

A browser extension and CLI tool to help QA and developer teams capture issues, analyze them with AI, and file them to GitHub.

## Architecture

Following the patterns of `steipete/summarize`, this project consists of:
- **CLI / Daemon**: A local Node.js server that handles LLM processing and GitHub integration.
- **Browser Extension**: A React-based side panel built with WXT that captures page context and sends reports to the daemon.

## Prerequisites

- **Node.js** (v22+)
- **pnpm**
- **GitHub CLI (`gh`)**: Authenticated and installed.
- **Google Gemini API Key**: Set as `GOOGLE_API_KEY` in your environment.

## Getting Started

### 1. Install dependencies
```bash
pnpm install
```

### 2. Build the CLI
```bash
pnpm build:cli
```

### 3. Configure the target repository
The tool needs to know which local repository to use when filing issues via `gh`.
```bash
./dist/cli.js config --repo /path/to/your/project
```

### 4. Start the Daemon
```bash
./dist/cli.js daemon
```

### 5. Install the Extension
1. Build the extension: `pnpm -C apps/browser-extension build`
2. Open Chrome and go to `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked" and select `apps/browser-extension/.output/chrome-mv3`

## Usage

1. Open the QA Assistant side panel in your browser.
2. Fill in the issue title.
3. Select "Filled by LLM" for fields you want the AI to handle (Type, Effort, Value).
4. Click "Submit Issue".
5. The daemon will:
   - Capture console logs from the page.
   - Use Gemini to analyze the report and generate a professional description and fix suggestions.
   - File a new issue in the configured GitHub repository using `gh`.

## Development

- **CLI**: `pnpm dev:cli`
- **Extension**: `pnpm dev:ext`
- **Linting**: `pnpm lint`
- **Formatting**: `pnpm format`
