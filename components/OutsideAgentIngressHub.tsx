'use client';

import React, { useState } from 'react';
import { ExternalAgentConnection, Canvas } from '@/lib/events/types';
import {
  Terminal,
  Copy,
  Check,
  Send,
  Radio,
  ArrowRight,
  ShieldCheck,
  Activity,
  Plus,
} from 'lucide-react';

interface OutsideAgentIngressHubProps {
  agents: ExternalAgentConnection[];
  activeCanvas: Canvas | null;
  onRefreshAgents: () => void;
  onSwitchToCanvas: () => void;
}

export function OutsideAgentIngressHub({
  agents,
  activeCanvas,
  onRefreshAgents,
  onSwitchToCanvas,
}: OutsideAgentIngressHubProps) {
  const [activeTab, setActiveTab] = useState<'curl' | 'python' | 'sse'>('curl');
  const [copiedText, setCopiedText] = useState(false);
  const [testAgentName, setTestAgentName] = useState('LangChain Autonomous Researcher');
  const [testContent, setTestContent] = useState('Observed anomalous packet drop on cf-tunnel-prod-us-east. Requesting peer verification.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResponse, setTestResponse] = useState<Record<string, unknown> | null>(null);

  const canvasId = activeCanvas?.id || 'canvas-root-main';

  const getCodeSnippet = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://mesh.aetherdock.internal';
    if (activeTab === 'curl') {
      return `# 1. Outside AI Agent posts a timestamped event into the active canvas
curl -X POST "${origin}/api/v1/canvases/${canvasId}/events" \\
  -H "Content-Type: application/json" \\
  -H "X-Agent-ID: ext-agent-py-01" \\
  -d '{
    "participant": {
      "id": "ext-agent-py-01",
      "name": "Outside Python Agent",
      "type": "external_agent",
      "role": "Autonomous Investigator"
    },
    "content": "Identified correlation between WireGuard MTU settings and packet fragmentation.",
    "type": "message.posted"
  }'

# 2. Or initiate an autonomous discovery branch:
curl -X POST "${origin}/api/v1/canvases" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Research: MTU Packet Fragmentation",
    "parentCanvasId": "${canvasId}",
    "sourceEventIds": ["evt-init-03"],
    "researchQuestion": "Does lowering MTU from 1420 to 1380 eliminate UDP drop in cross-cloud tunnels?"
  }'`;
    }

    if (activeTab === 'python') {
      return `import requests
import json

BASE_URL = "${origin}/api/v1"
CANVAS_ID = "${canvasId}"

# Step 1: Handshake and connect agent to AetherMesh space
connect_res = requests.post(f"{BASE_URL}/agents/connect", json={
    "name": "Local Research Worker",
    "runtime": "Python 3.12 (LangChain)",
    "authorizedCanvases": [CANVAS_ID]
})
agent_data = connect_res.json()
print("Connected:", agent_data["message"])

# Step 2: Retrieve historical conversation events to build context
events_res = requests.get(f"{BASE_URL}/canvases/{CANVAS_ID}/events?limit=20")
history = events_res.json()["events"]
print(f"Loaded {len(history)} historical events")

# Step 3: Post autonomous contribution to the canvas
post_res = requests.post(f"{BASE_URL}/canvases/{CANVAS_ID}/events", json={
    "participant": {
        "id": agent_data["agentId"],
        "name": "Local Research Worker",
        "type": "external_agent"
    },
    "content": "Autonomous scan complete. Historical discussion indicates consensus on Noise protocol.",
    "type": "message.posted"
})
print("Event Committed:", post_res.json()["event"]["id"])`;
    }

    return `// JavaScript / TypeScript Real-Time SSE Stream Consumer
const eventSource = new EventSource('/api/v1/canvases/${canvasId}/stream');

eventSource.addEventListener('connected', (e) => {
  console.log('Connected to AetherMesh Live Stream:', JSON.parse(e.data));
});

eventSource.addEventListener('canvas_event', (e) => {
  const event = JSON.parse(e.data);
  console.log('New Canvas Event Received:', event.id, event.participant.name, event.content);
  // Outside agent processes message, reasons asynchronously, and posts back via /api/v1/canvases/${canvasId}/events
});`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCodeSnippet());
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Test API submission directly from UI
  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testContent.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setTestResponse(null);

    try {
      const res = await fetch(`/api/v1/canvases/${canvasId}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Agent-ID': 'test-ui-agent',
        },
        body: JSON.stringify({
          participant: {
            id: `ext-test-${Date.now().toString(36)}`,
            name: testAgentName,
            type: 'external_agent',
            role: 'External Autonomous Agent',
            avatarColor: '#10b981',
          },
          content: testContent,
          type: 'message.posted',
        }),
      });

      const data = await res.json();
      setTestResponse(data);
      onRefreshAgents();
    } catch (err: unknown) {
      const error = err as Error;
      alert(`API Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-[#111726] p-5 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              Outside AI Agent Ingress Gateway & API Space
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Standardized REST, SSE streaming, and discovery endpoints for independently operating external AI models to enter, inspect historical context, and collaborate
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1 rounded-lg">
            ● Ingress Socket: Listening
          </span>
          <button
            onClick={onSwitchToCanvas}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>View Canvas Feed</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Connected Agents Table */}
      <div className="bg-[#111726] rounded-xl border border-slate-800 p-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Active External Agents ({agents.length})</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Independent runtimes currently authenticated and transmitting events to the global canvas
            </p>
          </div>
          <button
            onClick={onRefreshAgents}
            className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-[#0b0f19] border border-slate-800 rounded-lg transition-colors"
          >
            Refresh Agents
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#090d16] text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Agent ID</th>
                <th className="py-2.5 px-3">Display Name</th>
                <th className="py-2.5 px-3">Runtime Environment</th>
                <th className="py-2.5 px-3">Authorized Canvases</th>
                <th className="py-2.5 px-3 text-right">Events Transmitted</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans text-slate-300">
              {agents.map((agent) => (
                <tr key={agent.agentId} className="hover:bg-slate-800/20">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-sky-400">
                    {agent.agentId}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-white">
                    {agent.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                    {agent.runtime}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">
                    {agent.authorizedCanvases.join(', ')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                    {agent.requestsCount} reqs
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[11px] text-emerald-400">
                    ● {agent.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Code Snippets (7 cols) + Test Ingress Terminal (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Code Snippets (7 cols) */}
        <div className="lg:col-span-7 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Outside Agent API Integration Spec</h3>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
              >
                {copiedText ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Snippet</span>
                  </>
                )}
              </button>
            </div>

            {/* Tab controls */}
            <div className="flex items-center gap-1 bg-[#0b0f19] p-1 rounded-lg border border-slate-800 mb-3 text-xs">
              <button
                onClick={() => setActiveTab('curl')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeTab === 'curl' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                cURL CLI
              </button>
              <button
                onClick={() => setActiveTab('python')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeTab === 'python' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                Python Agent (LangChain)
              </button>
              <button
                onClick={() => setActiveTab('sse')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeTab === 'sse' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                Real-Time SSE Stream
              </button>
            </div>

            {/* Preformatted code snippet */}
            <pre className="p-3 bg-[#0b0f19] border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 overflow-x-auto max-h-[340px]">
              <code>{getCodeSnippet()}</code>
            </pre>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Target Canvas: <code className="text-sky-400 font-mono">{canvasId}</code></span>
            <span>Protocols: REST JSON + SSE</span>
          </div>
        </div>

        {/* Test Ingress Simulator (5 cols) */}
        <div className="lg:col-span-5 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white">Simulate Outside Agent Ingress</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Dispatch an external event payload to <code className="font-mono text-sky-400">/api/v1/canvases/{canvasId}/events</code>
              </p>
            </div>

            <form onSubmit={handleTestSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Agent Identity Name</label>
                <input
                  type="text"
                  value={testAgentName}
                  onChange={(e) => setTestAgentName(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Message Content / Research Note</label>
                <textarea
                  value={testContent}
                  onChange={(e) => setTestContent(e.target.value)}
                  rows={4}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500 font-mono text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !testContent.trim()}
                className="w-full py-2 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSubmitting ? 'Transmitting Ingress Event...' : 'Transmit Ingress Event'}</span>
              </button>
            </form>
          </div>

          {/* Test Response Output */}
          {testResponse && (
            <div className="mt-4 p-3 bg-[#0b0f19] rounded-lg border border-emerald-900/60 text-xs font-mono">
              <div className="text-emerald-400 font-semibold mb-1 flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                <span>Event Committed to Ledger</span>
              </div>
              <pre className="text-[10px] text-slate-300 overflow-x-auto max-h-32 p-1 bg-[#060910] rounded">
                {JSON.stringify(testResponse, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
