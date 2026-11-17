'use client';

import React, { useState } from 'react';
import { NetworkNode, DockedAIModel } from '@/lib/types';
import {
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  Server,
  Zap,
  Activity,
  Bot,
  ExternalLink,
} from 'lucide-react';

interface NodeTopologyViewProps {
  nodes: NetworkNode[];
  dockedModels: DockedAIModel[];
  onSelectNode: (node: NetworkNode) => void;
  onSelectModel: (model: DockedAIModel) => void;
  onOpenDockModal: () => void;
  onProbeNode: (nodeId: string) => void;
  onSwitchToConvo: () => void;
}

export function NodeTopologyView({
  nodes,
  dockedModels,
  onSelectNode,
  onSelectModel,
  onOpenDockModal,
  onProbeNode,
  onSwitchToConvo,
}: NodeTopologyViewProps) {
  const [selectedEntityId, setSelectedEntityId] = useState<string>(nodes[0]?.id || '');
  const [filterType, setFilterType] = useState<string>('all');

  const selectedNode = nodes.find((n) => n.id === selectedEntityId);
  const selectedModel = dockedModels.find((m) => m.id === selectedEntityId);

  // Filter nodes based on user selection
  const filteredNodes = nodes.filter((node) => {
    if (filterType === 'all') return true;
    return node.type === filterType;
  });

  // Fixed coordinate placement for stable, aesthetic graph layout
  const nodePositions: Record<string, { x: number; y: number; color: string; label: string }> = {
    'node-cf-1': { x: 160, y: 130, color: '#f59e0b', label: 'Cloudflare Tunnel' },
    'node-gw-4': { x: 440, y: 100, color: '#0ea5e9', label: 'AI Universal Gateway' },
    'node-wg-2': { x: 440, y: 280, color: '#10b981', label: 'WireGuard Mesh Hub' },
    'node-mcp-3': { x: 180, y: 390, color: '#8b5cf6', label: 'MCP Tool Server' },
    'node-edge-5': { x: 700, y: 220, color: '#ec4899', label: 'Edge Worker & KV' },
  };

  // Fallback positioning for dynamically added nodes
  const getNodePos = (id: string, index: number) => {
    if (nodePositions[id]) return nodePositions[id];
    const angle = (index / nodes.length) * 2 * Math.PI;
    return {
      x: 440 + Math.cos(angle) * 250,
      y: 240 + Math.sin(angle) * 160,
      color: '#38bdf8',
      label: 'Mesh Node',
    };
  };

  // Pre-defined network topology connections
  const connections = [
    { from: 'node-cf-1', to: 'node-gw-4', label: 'mTLS Ingress' },
    { from: 'node-cf-1', to: 'node-wg-2', label: 'Overlay Route' },
    { from: 'node-gw-4', to: 'node-wg-2', label: 'Backbone Tunnel' },
    { from: 'node-gw-4', to: 'node-edge-5', label: 'KV State Cache' },
    { from: 'node-wg-2', to: 'node-mcp-3', label: 'Encrypted JSON-RPC' },
    { from: 'node-mcp-3', to: 'node-gw-4', label: 'Tool Invocation' },
    { from: 'node-wg-2', to: 'node-edge-5', label: 'Mesh Sync' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#111726] p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight">
            Distributed Mesh Topology & AI Endpoints
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time packet routing fabric linking Cloudflare tunnels, WireGuard mesh, and MCP tool servers
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#0b0f19] p-1 rounded-lg border border-slate-800 text-xs">
          {[
            { id: 'all', label: 'All Fabric' },
            { id: 'cloudflare_tunnel', label: 'Cloudflare Tunnels' },
            { id: 'wireguard_mesh', label: 'WireGuard Mesh' },
            { id: 'mcp_server', label: 'MCP Servers' },
            { id: 'ai_gateway', label: 'Gateways' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                filterType === tab.id
                  ? 'bg-slate-800 text-sky-400 font-medium shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Graph & Telemetry Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SVG Interactive Canvas: 8 columns */}
        <div className="lg:col-span-8 bg-[#090d16] rounded-xl border border-slate-800 p-4 relative overflow-hidden min-h-[520px] flex flex-col justify-between">
          {/* Subtle grid pattern background */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(#38bdf8 1px, transparent 1px), radial-gradient(#38bdf8 1px, #090d16 1px)',
              backgroundSize: '32px 32px',
              backgroundPosition: '0 0, 16px 16px',
            }}
          />

          {/* Canvas Header Legend */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500 inline-block" />
                Cloudflare Ingress
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                WireGuard Mesh
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500 inline-block" />
                AI Gateway
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-purple-500 inline-block" />
                MCP Server
              </span>
            </div>
            <div className="text-slate-400 font-mono text-[11px] tabular-nums">
              Active Mesh Nodes: {filteredNodes.length} · Docked AI: {dockedModels.length}
            </div>
          </div>

          {/* SVG Diagram Canvas */}
          <div className="relative z-10 flex-1 my-2 overflow-x-auto flex items-center justify-center">
            <svg
              viewBox="0 0 880 500"
              className="w-full max-w-[880px] h-[480px] select-none"
            >
              <defs>
                {/* Linear gradients for packet paths */}
                <linearGradient id="grad-cf-gw" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="grad-mesh" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.7" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Network Connection Lines */}
              {connections.map((conn, idx) => {
                const posA = getNodePos(conn.from, 0);
                const posB = getNodePos(conn.to, 0);
                const isHighlighted =
                  selectedEntityId === conn.from || selectedEntityId === conn.to;

                return (
                  <g key={`conn-${idx}`}>
                    {/* Background line */}
                    <line
                      x1={posA.x}
                      y1={posA.y}
                      x2={posB.x}
                      y2={posB.y}
                      stroke={isHighlighted ? '#38bdf8' : '#1e293b'}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      opacity={isHighlighted ? 0.9 : 0.5}
                    />
                    {/* Midpoint label */}
                    <text
                      x={(posA.x + posB.x) / 2}
                      y={(posA.y + posB.y) / 2 - 6}
                      fill="#64748b"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {conn.label}
                    </text>
                  </g>
                );
              })}

              {/* Render Docked AI Model Satellites */}
              {dockedModels.map((model, idx) => {
                const parentNodePos = getNodePos(model.dockedNodeId, 0);
                // Offset satellite position relative to parent node
                const offsets = [
                  { dx: 60, dy: -60 },
                  { dx: -70, dy: 50 },
                  { dx: 65, dy: 60 },
                  { dx: -70, dy: -50 },
                ];
                const offset = offsets[idx % offsets.length];
                const mx = parentNodePos.x + offset.dx;
                const my = parentNodePos.y + offset.dy;
                const isSelected = selectedEntityId === model.id;

                return (
                  <g
                    key={model.id}
                    onClick={() => {
                      setSelectedEntityId(model.id);
                      onSelectModel(model);
                    }}
                    className="cursor-pointer transition-transform duration-200 hover:scale-105"
                  >
                    {/* Link from parent node to docked AI model */}
                    <line
                      x1={parentNodePos.x}
                      y1={parentNodePos.y}
                      x2={mx}
                      y2={my}
                      stroke={model.avatarColor}
                      strokeWidth="1.2"
                      strokeDasharray="2 2"
                      opacity="0.6"
                    />

                    {/* Satellite background badge */}
                    <circle
                      cx={mx}
                      cy={my}
                      r={isSelected ? 18 : 15}
                      fill="#0f172a"
                      stroke={model.avatarColor}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      filter={isSelected ? 'url(#glow)' : undefined}
                    />

                    {/* AI Icon in center */}
                    <text
                      x={mx}
                      y={my + 4}
                      fill={model.avatarColor}
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      AI
                    </text>

                    {/* AI Label */}
                    <text
                      x={mx}
                      y={my + 28}
                      fill={isSelected ? '#38bdf8' : '#94a3b8'}
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {model.name}
                    </text>
                  </g>
                );
              })}

              {/* Render Primary Network Nodes */}
              {nodes.map((node, index) => {
                const pos = getNodePos(node.id, index);
                const isSelected = selectedEntityId === node.id;
                const isFilteredOut = filterType !== 'all' && node.type !== filterType;

                return (
                  <g
                    key={node.id}
                    onClick={() => {
                      setSelectedEntityId(node.id);
                      onSelectNode(node);
                    }}
                    className="cursor-pointer transition-transform duration-200"
                    opacity={isFilteredOut ? 0.25 : 1}
                  >
                    {/* Outer pulse boundary */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 36 : 30}
                      fill="#111726"
                      stroke={pos.color}
                      strokeWidth={isSelected ? 3 : 1.5}
                      filter={isSelected ? 'url(#glow)' : undefined}
                    />

                    {/* Inner core circle */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 18 : 14}
                      fill={pos.color}
                      opacity={isSelected ? 0.3 : 0.15}
                    />

                    {/* Node Type Monogram */}
                    <text
                      x={pos.x}
                      y={pos.y + 4}
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {node.type === 'cloudflare_tunnel'
                        ? 'CF'
                        : node.type === 'wireguard_mesh'
                        ? 'WG'
                        : node.type === 'mcp_server'
                        ? 'MCP'
                        : node.type === 'ai_gateway'
                        ? 'GW'
                        : 'ED'}
                    </text>

                    {/* Primary Node Name Label */}
                    <text
                      x={pos.x}
                      y={pos.y + 48}
                      fill={isSelected ? '#38bdf8' : '#f1f5f9'}
                      fontSize="11"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {node.name}
                    </text>

                    {/* Latency and Status */}
                    <text
                      x={pos.x}
                      y={pos.y + 62}
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {node.latencyMs}ms · {node.protocol}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Action Footer inside Canvas */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs">
            <span className="text-slate-400">
              Click any node or docked AI model to inspect protocols and trigger direct API comms
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={onSwitchToConvo}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <span>Open Group Conversation</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Entity Telemetry Panel: 4 columns */}
        <div className="lg:col-span-4 bg-[#111726] rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          {selectedModel ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    Docked AI Model
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{selectedModel.name}</h3>
                  <p className="text-xs text-sky-400 mt-0.5">{selectedModel.role}</p>
                </div>
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs"
                  style={{
                    backgroundColor: `${selectedModel.avatarColor}20`,
                    color: selectedModel.avatarColor,
                    borderColor: `${selectedModel.avatarColor}50`,
                  }}
                >
                  <Bot className="h-4 w-4" />
                </div>
              </div>

              {/* Model Spec Parameters */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Model Identifier</span>
                  <span className="font-mono text-slate-200">{selectedModel.modelIdentifier}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Host Routing Node</span>
                  <span className="font-mono text-sky-400">{selectedModel.dockedNodeId}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Docking Status</span>
                  <span className="font-mono text-emerald-400 uppercase text-[11px]">
                    ● {selectedModel.status}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">API Latency</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {selectedModel.latencyMs}ms
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Total Mesh Transmissions</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {selectedModel.totalCalls} calls
                  </span>
                </div>
              </div>

              {/* System Instruction Snippet */}
              <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Docked Persona & Ingress Directive
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3">
                  {selectedModel.systemPrompt}
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={onSwitchToConvo}
                  className="w-full py-2 px-3 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Address {selectedModel.name} in Convo
                </button>
              </div>
            </div>
          ) : selectedNode ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    {selectedNode.type.replace('_', ' ')}
                  </span>
                  <h3 className="text-base font-bold text-white mt-0.5 font-mono">{selectedNode.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <span>{selectedNode.region}</span>
                    <span>·</span>
                    <span className="text-emerald-400 font-mono">Uptime {selectedNode.uptimePercent}%</span>
                  </div>
                </div>
                <div className="h-8 w-8 rounded-lg bg-slate-800 text-sky-400 border border-slate-700 flex items-center justify-center">
                  {selectedNode.type === 'cloudflare_tunnel' ? (
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                  ) : selectedNode.type === 'wireguard_mesh' ? (
                    <Layers className="h-4 w-4 text-emerald-400" />
                  ) : selectedNode.type === 'mcp_server' ? (
                    <Server className="h-4 w-4 text-purple-400" />
                  ) : (
                    <Cpu className="h-4 w-4 text-sky-400" />
                  )}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#0b0f19] p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Ping Latency</span>
                  <span className="text-base font-bold text-white font-mono tabular-nums">
                    {selectedNode.latencyMs}ms
                  </span>
                </div>
                <div className="bg-[#0b0f19] p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Packets In/Out</span>
                  <span className="text-xs font-semibold text-slate-200 font-mono tabular-nums">
                    {(selectedNode.packetsIn / 1000).toFixed(0)}k / {(selectedNode.packetsOut / 1000).toFixed(0)}k
                  </span>
                </div>
              </div>

              {/* Protocol Endpoint */}
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Public Ingress / Endpoint</span>
                  <div className="p-2 bg-[#0b0f19] rounded-lg border border-slate-800 font-mono text-[11px] text-sky-400 truncate">
                    {selectedNode.endpoint}
                  </div>
                </div>

                {/* Specific Node Configurations */}
                {selectedNode.tunnelConfig && (
                  <div className="p-2.5 bg-[#0b0f19] rounded-lg border border-slate-800 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Tunnel ID:</span>
                      <span className="font-mono text-slate-300">
                        {selectedNode.tunnelConfig.tunnelId.slice(0, 14)}...
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Origin Service:</span>
                      <span className="font-mono text-slate-300">
                        {selectedNode.tunnelConfig.originService}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Zero Trust Policy:</span>
                      <span className="text-amber-400">{selectedNode.tunnelConfig.zeroTrustPolicy}</span>
                    </div>
                  </div>
                )}

                {selectedNode.meshConfig && (
                  <div className="p-2.5 bg-[#0b0f19] rounded-lg border border-slate-800 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Mesh IP CIDR:</span>
                      <span className="font-mono text-emerald-400">
                        {selectedNode.meshConfig.meshIp}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Listen Port:</span>
                      <span className="font-mono text-slate-300">
                        {selectedNode.meshConfig.listenPort}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Active Peers:</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {selectedNode.meshConfig.peerCount} connected
                      </span>
                    </div>
                  </div>
                )}

                {selectedNode.mcpConfig && (
                  <div className="p-2.5 bg-[#0b0f19] rounded-lg border border-slate-800 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>JSON-RPC Version:</span>
                      <span className="font-mono text-purple-400">2.0</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Exported Tools:</span>
                      <span className="font-mono text-slate-200 tabular-nums">
                        {selectedNode.mcpConfig.tools.length} available
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-1">
                      {selectedNode.mcpConfig.tools.map((t) => t.name).join(', ')}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => onProbeNode(selectedNode.id)}
                  className="w-full py-2 px-3 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Activity className="h-3.5 w-3.5 text-sky-400" />
                  Probe Comms & Handshake
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Select a node to inspect its telemetry
            </div>
          )}

          {/* Quick Dock Callout */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Need to attach another model?</span>
            <button
              onClick={onOpenDockModal}
              className="text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              Dock AI <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
