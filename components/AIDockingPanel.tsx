'use client';

import React, { useState } from 'react';
import { DockedAIModel, NetworkNode, ApiCommsTestResult } from '@/lib/types';
import {
  Bot,
  Send,
  Radio,
  Plus,
  Terminal,
  Check,
  Copy,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface AIDockingPanelProps {
  dockedModels: DockedAIModel[];
  nodes: NetworkNode[];
  onOpenDockModal: () => void;
  onSelectModel: (model: DockedAIModel) => void;
  onSwitchToConvo: () => void;
}

export function AIDockingPanel({
  dockedModels,
  nodes,
  onOpenDockModal,
  onSelectModel,
  onSwitchToConvo,
}: AIDockingPanelProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id || 'node-gw-4');
  const [testPayloadType, setTestPayloadType] = useState<string>('chat_completion');
  const [customPayload, setCustomPayload] = useState<string>(
    JSON.stringify(
      {
        model: 'gemini-4-hydrogen',
        messages: [{ role: 'user', content: 'Ping mesh router for latency status' }],
        stream: false,
      },
      null,
      2
    )
  );
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [testResult, setTestResult] = useState<ApiCommsTestResult | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeSnippetTab, setActiveSnippetTab] = useState<'curl' | 'python' | 'mcp'>('curl');

  // Handle template selection
  const handleTemplateChange = (template: string) => {
    setTestPayloadType(template);
    if (template === 'chat_completion') {
      setCustomPayload(
        JSON.stringify(
          {
            model: 'gemini-4-hydrogen',
            messages: [{ role: 'user', content: 'Ping mesh router for latency status' }],
            temperature: 0.7,
          },
          null,
          2
        )
      );
    } else if (template === 'mcp_tool_call') {
      setCustomPayload(
        JSON.stringify(
          {
            jsonrpc: '2.0',
            id: 1,
            method: 'tools/call',
            params: {
              name: 'fetch_node_metrics',
              arguments: { nodeId: 'cf-tunnel-prod-us-east', metric: 'latency' },
            },
          },
          null,
          2
        )
      );
    } else if (template === 'wireguard_ping') {
      setCustomPayload(
        JSON.stringify(
          {
            type: 'mesh_keepalive',
            meshCidr: '100.64.0.1/24',
            peerHandshake: 'Noise_IKpsk2',
            timestamp: new Date().toISOString(),
          },
          null,
          2
        )
      );
    }
  };

  // Transmit real API comms test via /api/dock
  const handleTransmitComms = async () => {
    setIsTransmitting(true);
    setTestResult(null);

    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(customPayload);
      } catch {
        parsedPayload = { rawText: customPayload };
      }

      const res = await fetch('/api/dock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test_comms',
          targetNodeId: selectedNodeId,
          payload: parsedPayload,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setTestResult(data);
      } else {
        alert(data.error || 'Failed to transmit comms');
      }
    } catch (err: unknown) {
      const error = err as Error;
      alert(`API comms error: ${error.message}`);
    } finally {
      setIsTransmitting(false);
    }
  };

  const getCodeSnippet = () => {
    if (activeSnippetTab === 'curl') {
      return `# Transmit API payload to AetherMesh AI Gateway through Cloudflare Tunnel
curl -X POST https://ais-dev-huh6r432456sto5rwj5zyh-59263200096.us-east5.run.app/api/dock \\
  -H "Content-Type: application/json" \\
  -H "X-Mesh-Node: cf-tunnel-prod-us-east" \\
  -d '{
    "action": "test_comms",
    "targetNodeId": "${selectedNodeId}",
    "payload": {
      "model": "external-agent-01",
      "prompt": "Hello group convo from external terminal"
    }
  }'`;
    }
    if (activeSnippetTab === 'python') {
      return `import requests

# Dock any external AI model or agent into AetherMesh
response = requests.post(
    "https://ais-dev-huh6r432456sto5rwj5zyh-59263200096.us-east5.run.app/api/dock",
    headers={"Content-Type": "application/json"},
    json={
        "action": "dock_external_model",
        "modelConfig": {
            "name": "Custom Reasoning Agent",
            "modelIdentifier": "local-qwen-72b",
            "dockedNodeId": "${selectedNodeId}",
            "role": "External Security Sentinel"
        }
    }
)
print("Docked:", response.json())`;
    }
    return `// Call MCP tools across the AetherMesh WireGuard overlay
const response = await fetch('/api/mcp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'fetch_node_metrics',
      arguments: { nodeId: 'cf-tunnel-prod-us-east' }
    }
  })
});
const { result } = await response.json();
console.log('MCP Result:', result);`;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(getCodeSnippet());
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111726] p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight">
            AI Model Docking & API Comms Hub
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Attach any LLM (Gemini, Claude, DeepSeek, Llama, Ollama, or custom APIs) to network nodes and participate in the group conversation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenDockModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Dock New AI Model
          </button>
        </div>
      </div>

      {/* Docked Models Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dockedModels.map((model) => {
          const hostNode = nodes.find((n) => n.id === model.dockedNodeId);
          return (
            <div
              key={model.id}
              onClick={() => onSelectModel(model)}
              className="bg-[#111726] hover:bg-[#151c2e] p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs"
                      style={{
                        backgroundColor: `${model.avatarColor}20`,
                        color: model.avatarColor,
                      }}
                    >
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white group-hover:text-sky-400 transition-colors">
                        {model.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {model.provider}
                      </span>
                    </div>
                  </div>
                  {model.isRealGenAI && (
                    <span className="text-[10px] bg-sky-950 text-sky-400 border border-sky-800/80 px-1.5 py-0.5 rounded font-mono font-semibold">
                      Live AI
                    </span>
                  )}
                </div>

                <div className="mt-3 text-xs text-slate-300 font-medium">
                  {model.role}
                </div>

                {/* Node connection details */}
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Host Node:</span>
                    <span className="font-mono text-slate-200">
                      {hostNode ? hostNode.name : model.dockedNodeId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Model ID:</span>
                    <span className="font-mono text-slate-300 truncate max-w-[130px]">
                      {model.modelIdentifier}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Comms:</span>
                    <span className="font-mono text-emerald-400 tabular-nums">
                      {model.latencyMs}ms · {model.totalCalls} calls
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-sky-400">
                <span className="text-[11px] text-slate-500">Status: {model.status}</span>
                <span className="flex items-center gap-1 font-semibold group-hover:translate-x-0.5 transition-transform">
                  Inspect <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* API Comms Tester & Code Integration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive API Comms Tester (7 cols) */}
        <div className="lg:col-span-7 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">Live Node API Comms Tester</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">POST /api/dock</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Host Node
                </label>
                <select
                  value={selectedNodeId}
                  onChange={(e) => setSelectedNodeId(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name} ({node.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Payload Template
                </label>
                <select
                  value={testPayloadType}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  <option value="chat_completion">AI Gateway Chat (/v1/chat)</option>
                  <option value="mcp_tool_call">MCP JSON-RPC Tool Call</option>
                  <option value="wireguard_ping">WireGuard Noise Mesh Ping</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                JSON API Payload
              </label>
              <textarea
                value={customPayload}
                onChange={(e) => setCustomPayload(e.target.value)}
                rows={6}
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-3 text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              Validates SSL handshake, origin route, and Cloudflare tunnel encapsulation
            </span>
            <button
              onClick={handleTransmitComms}
              disabled={isTransmitting}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isTransmitting ? (
                <span>Transmitting Packet...</span>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Transmit Comms</span>
                </>
              )}
            </button>
          </div>

          {/* Test Result Display */}
          {testResult && (
            <div className="mt-4 p-3 bg-[#0b0f19] rounded-lg border border-slate-800 text-xs font-mono">
              <div className="flex items-center justify-between text-emerald-400 mb-2 font-semibold">
                <span>HTTP {testResult.httpStatus} OK · Verified Ingress</span>
                <span className="tabular-nums">{testResult.latencyMs}ms roundtrip</span>
              </div>
              <div className="text-slate-400 text-[11px] space-y-1 mb-2">
                <div>Endpoint: {testResult.targetEndpoint}</div>
                <div>CF-Ray: {testResult.headers['cf-ray']}</div>
                <div>Router: {testResult.headers['x-mesh-router']}</div>
              </div>
              <pre className="text-slate-300 text-[10px] overflow-x-auto bg-[#070a12] p-2 rounded">
                {JSON.stringify(testResult.responsePayload, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Right: External Docking Integration Snippets (5 cols) */}
        <div className="lg:col-span-5 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">External Model Docking Snippet</h3>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Language Tabs */}
            <div className="flex items-center gap-1 bg-[#0b0f19] p-1 rounded-lg border border-slate-800 mb-3 text-xs">
              <button
                onClick={() => setActiveSnippetTab('curl')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeSnippetTab === 'curl'
                    ? 'bg-slate-800 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                cURL
              </button>
              <button
                onClick={() => setActiveSnippetTab('python')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeSnippetTab === 'python'
                    ? 'bg-slate-800 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Python
              </button>
              <button
                onClick={() => setActiveSnippetTab('mcp')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeSnippetTab === 'mcp'
                    ? 'bg-slate-800 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                TypeScript MCP
              </button>
            </div>

            {/* Code Box */}
            <pre className="p-3 bg-[#0b0f19] border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 overflow-x-auto max-h-[300px]">
              <code>{getCodeSnippet()}</code>
            </pre>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Docked models join the live chat room</span>
            <button
              onClick={onSwitchToConvo}
              className="text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              Open Group Convo <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
