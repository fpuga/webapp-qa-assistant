export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('QA Assistant Content Script Loaded');
    
    // Simple way to capture logs: push them to a global array
    (window as any).__qa_logs = (window as any).__qa_logs || [];
    
    const originalLog = console.log;
    console.log = (...args) => {
      (window as any).__qa_logs.push({ type: 'log', args: args.map(String), time: Date.now() });
      originalLog.apply(console, args);
    };

    const originalError = console.error;
    console.error = (...args) => {
      (window as any).__qa_logs.push({ type: 'error', args: args.map(String), time: Date.now() });
      originalError.apply(console, args);
    };

    // Listen for messages from the sidepanel
    browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'GET_LOGS') {
        sendResponse((window as any).__qa_logs);
      }
    });
  },
});
