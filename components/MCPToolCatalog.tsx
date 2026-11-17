'use client';

import React, { useState } from 'react';
import { NetworkNode, MCPToolDefinition } from '@/lib/types';
import { Server, Play, Terminal, CheckCircle2, Copy, Check } from 'lucide-react';

interface MCPToolCatalogProps {
  nodes: NetworkNode[];
  onExecuteTool: (toolName: string, args: Record<string, unknown>) => Promise<void>;
  onSwitchToConvo: () => void;
}

export function MCPToolCatalog({
  nodes,
  onExecuteTool,
  onSwitchToConvo,
}: MCPToolCatalogProps) {
  const mcpNode = nodes.find((n) => n.type === 'mcp_server') || nodes[0];
  const tools = mcpNode?.mcpConfig?.tools || [];

  const [selectedTool, setSelectedTool] = useState<MCPToolDefinition>(tools[0] || {
    name: 'fetch_node_metrics',
    description: 'Query live packet throughput and health',
    parameters: { type: 'object', properties: {} },
  });

  const [inputArgs, setInputArgs] = useState<string>(
    JSON.stringify({ nodeId: 'cf-tunnel-prod-us-east', metric: 'latency' }, null, 2)
  );

  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<Record<string, unknown> | null>(null);
  const [copiedRpc, setCopiedRpc] = useState(false);

  const handleSelectTool = (tool: MCPToolDefinition) => {
    setSelectedTool(tool);
    setExecutionResult(null);

    // Provide helpful sample arguments based on selected tool
    if (tool.name === 'fetch_node_metrics') {
      setInputArgs(JSON.stringify({ nodeId: 'cf-tunnel-prod-us-east', metric: 'latency' }, null, 2));
    } else if (tool.name === 'query_vector_memory') {
      setInputArgs(JSON.stringify({ query: 'WireGuard noise handshake parameters', topK: 3 }, null, 2));
    } else if (tool.name === 'cloudflare_tunnel_route') {
      setInputArgs(
        JSON.stringify(
          {
            tunnelId: '8f7a9321-cf01-49b2-991b-d12847a9ef33',
            servicePath: 'http://10.240.0.14:8080',
          },
          null,
          2
        )
      );
    } else if (tool.name === 'execute_mesh_rpc') {
      setInputArgs(JSON.stringify({ targetPeer: '100.64.0.1', command: 'ping_keepalive' }, null, 2));
    } else if (tool.name === 'broadcast_convo_alert') {
      setInputArgs(
        JSON.stringify(
          { severity: 'info', message: 'Ingress routing tables updated across cluster' },
          null,
          2
        )
      );
    } else {
      setInputArgs('{}');
    }
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    setExecutionResult(null);

    try {
      let parsed = {};
      try {
        parsed = JSON.parse(inputArgs);
      } catch {
        parsed = {};
      }

      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: {
            name: selectedTool.name,
            arguments: parsed,
          },
        }),
      });

      const data = await res.json();
      if (data.result?.content?.[0]?.text) {
        setExecutionResult(JSON.parse(data.result.content[0].text));
      } else {
        setExecutionResult(data.result || data);
      }
    } catch (err: unknown) {
      const error = err as Error;
      alert(`MCP Execution error: ${error.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const getRpcSample = () => {
    let parsed = {};
    try {
      parsed = JSON.parse(inputArgs);
    } catch {
      parsed = {};
    }

    return JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: selectedTool.name,
          arguments: parsed,
        },
      },
      null,
      2
    );
  };

  const handleCopyRpc = () => {
    navigator.clipboard.writeText(getRpcSample());
    setCopiedRpc(true);
    setTimeout(() => setCopiedRpc(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111726] p-4 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-purple-400" />
            <h2 className="text-base font-semibold text-white tracking-tight">
              Model Context Protocol (MCP) Server Registry
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Exported JSON-RPC 2.0 tools accessible by all docked AI models over the WireGuard overlay and Cloudflare tunnels
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Server: {mcpNode.name}</span>
          <span>·</span>
          <span className="text-emerald-400">Endpoint: /api/mcp</span>
        </div>
      </div>

      {/* Main Grid: Tool List (4 cols) & Execution Console (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Tools List */}
        <div className="lg:col-span-4 bg-[#111726] rounded-xl border border-slate-800 p-4 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
            Registered Mesh Tools ({tools.length})
          </span>

          <div className="space-y-2">
            {tools.map((tool) => {
              const isSelected = selectedTool.name === tool.name;
              return (
                <button
                  key={tool.name}
                  onClick={() => handleSelectTool(tool)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isSelected
                      ? 'bg-purple-950/40 border-purple-500/80 text-white shadow-xs'
                      : 'bg-[#0b0f19] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-xs text-purple-300">
                      {tool.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">JSON-RPC</span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {tool.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Tool Execution Console */}
        <div className="lg:col-span-8 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-4">
              <div>
                <span className="text-[11px] font-mono text-purple-400 uppercase tracking-wider block">
                  Tool Execution Spec
                </span>
                <h3 className="text-base font-bold text-white font-mono mt-0.5">
                  {selectedTool.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1">{selectedTool.description}</p>
              </div>

              <button
                onClick={handleCopyRpc}
                className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-[#0b0f19] border border-slate-800 rounded-lg transition-colors"
              >
                {copiedRpc ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy RPC</span>
                  </>
                )}
              </button>
            </div>

            {/* Input Schema Parameters */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                JSON-RPC Arguments (`params.arguments`)
              </label>
              <textarea
                value={inputArgs}
                onChange={(e) => setInputArgs(e.target.value)}
                rows={5}
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-3 text-xs font-mono text-purple-300 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between border-t border-slate-800 pt-3">
              <span className="text-xs text-slate-400">
                Executes via POST /api/mcp with jsonrpc: &quot;2.0&quot;
              </span>
              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isExecuting ? 'Invoking MCP Tool...' : 'Execute Tool Call'}</span>
              </button>
            </div>

            {/* Execution Result Box */}
            {executionResult && (
              <div className="mt-4 p-3 bg-[#0b0f19] rounded-lg border border-purple-900/60 text-xs font-mono">
                <div className="flex items-center justify-between text-emerald-400 mb-2 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    JSON-RPC 2.0 Success
                  </span>
                  <span className="text-slate-400 text-[10px]">Result</span>
                </div>
                <pre className="p-2.5 bg-[#070a12] rounded text-slate-200 overflow-x-auto max-h-48">
                  {JSON.stringify(executionResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
