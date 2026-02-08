import React, { useState, useEffect } from 'react';
import { browser } from 'wxt/browser';
import { parseSseStream } from '../../lib/sse';

export default function Sidepanel() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [effort, setEffort] = useState('auto');
  const [value, setValue] = useState('auto');
  const [type, setType] = useState('auto');
  const [status, setStatus] = useState('');
  const [issueUrl, setIssueUrl] = useState('');
  const [activeTab, setActiveTab] = useState<{ url?: string; title?: string }>({});

  useEffect(() => {
    async function getTab() {
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      if (tabs[0]) {
        setActiveTab({ url: tabs[0].url, title: tabs[0].title });
      }
    }
    getTab();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Starting...');
    setIssueUrl('');
    
    try {
      // Get logs from content script
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      let logs = [];
      if (tabs[0]?.id) {
        try {
          logs = await browser.tabs.sendMessage(tabs[0].id, { type: 'GET_LOGS' });
        } catch (e) {
          console.warn('Could not get logs from content script', e);
        }
      }

      const response = await fetch('http://127.0.0.1:8787/v1/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          effort,
          value,
          type,
          url: activeTab.url,
          pageTitle: activeTab.title,
          logs,
        }),
      });

      if (!response.body) throw new Error('No response body');

      for await (const message of parseSseStream(response.body)) {
        const data = JSON.parse(message.data);
        if (message.event === 'status') {
          setStatus(data.message);
        } else if (message.event === 'done') {
          setStatus('Issue created successfully!');
          setIssueUrl(data.url);
        } else if (message.event === 'error') {
          setStatus(`Error: ${data.message}`);
        }
      }
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div style={{ padding: '16px', fontFamily: 'sans-serif' }}>
      <h2>QA Assistant</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label>
          Title (Required)
          <input 
            type="text" 
            required 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: '100%', padding: '4px' }}
          />
        </label>
        
        <label>
          Description
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            style={{ width: '100%', padding: '4px' }}
          />
        </label>

        <label>
          Type
          <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: '100%', padding: '4px' }}>
            <option value="auto">Filled by LLM</option>
            <option value="bug">Bug</option>
            <option value="feature request">Feature Request</option>
            <option value="question">Question</option>
          </select>
        </label>

        <div style={{ display: 'flex', gap: '8px' }}>
          <label style={{ flex: 1 }}>
            Effort
            <select value={effort} onChange={(e) => setEffort(e.target.value)} style={{ width: '100%', padding: '4px' }}>
              <option value="auto">Filled by LLM</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label style={{ flex: 1 }}>
            Value
            <select value={value} onChange={(e) => setValue(e.target.value)} style={{ width: '100%', padding: '4px' }}>
              <option value="auto">Filled by LLM</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>

        <button type="submit" style={{ padding: '8px', cursor: 'pointer', marginTop: '8px' }}>Submit Issue</button>
      </form>
      
      {status && (
        <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f0f0f0', borderRadius: '4px', borderLeft: '4px solid #007bff' }}>
          <strong>Status:</strong> {status}
          {issueUrl && (
            <div style={{ marginTop: '8px' }}>
              <a href={issueUrl} target="_blank" rel="noreferrer" style={{ color: '#007bff' }}>View Issue on GitHub</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
