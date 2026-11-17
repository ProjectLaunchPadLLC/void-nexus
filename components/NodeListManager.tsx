'use client';

import React, { useState } from 'react';
import { NetworkNode } from '@/lib/types';
import {
  ShieldCheck,
  Layers,
  Server,
  Cpu,
  Plus,
  Activity,
  Settings,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
} from 'lucide-react';

interface NodeListManagerProps {
  nodes: NetworkNode[];
  onAddNode: () => void;
  onEditNode: (node: NetworkNode) => void;
  onProbeNode: (nodeId: string) => void;
  onToggleNodeStatus: (nodeId: string) => void;
}

export function NodeListManager({
  nodes,
  onAddNode,
  onEditNode,
  onProbeNode,
  onToggleNodeStatus,
}: NodeListManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredNodes = nodes.filter((node) => {
    const matchesSearch =
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || node.type === filterType;
    return matchesSearch && matchesType;
  });

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'cloudflare_tunnel':
        return <ShieldCheck className="h-4 w-4 text-amber-400" />;
      case 'wireguard_mesh':
        return <Layers className="h-4 w-4 text-emerald-400" />;
      case 'mcp_server':
        return <Server className="h-4 w-4 text-purple-400" />;
      case 'ai_gateway':
        return <Cpu className="h-4 w-4 text-sky-400" />;
      default:
        return <Activity className="h-4 w-4 text-pink-400" />;
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'online':
        return (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Active
          </span>
        );
      case 'degraded':
        return (
          <span className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
            <AlertTriangle className="h-3.5 w-3.5" />
            Degraded
          </span>
        );
      case 'syncing':
        return (
          <span className="flex items-center gap-1.5 text-xs text-sky-400 font-medium">
            <RotateCw className="h-3.5 w-3.5 animate-spin" />
            Syncing
          </span>
        );
      default:
        return <span className="text-xs text-slate-500 font-medium">Offline</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header and Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111726] p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight">
            Configured Infrastructure Nodes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage Cloudflare Tunnels, WireGuard mesh networks, MCP servers, and ingress gateways
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search nodes or endpoints..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-[#0b0f19] border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 w-56"
            />
          </div>

          {/* Type filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
          >
            <option value="all">All Types</option>
            <option value="cloudflare_tunnel">Cloudflare Tunnels</option>
            <option value="wireguard_mesh">WireGuard Mesh</option>
            <option value="mcp_server">MCP Servers</option>
            <option value="ai_gateway">AI Gateways</option>
            <option value="edge_worker">Edge Workers</option>
          </select>

          {/* Add Node Button */}
          <button
            onClick={onAddNode}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Node
          </button>
        </div>
      </div>

      {/* Nodes Table */}
      <div className="bg-[#111726] rounded-xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#090d16] border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Node Name & ID</th>
                <th className="py-3 px-4 font-semibold">Type & Protocol</th>
                <th className="py-3 px-4 font-semibold">Public Ingress / Endpoint</th>
                <th className="py-3 px-4 font-semibold text-right">Latency</th>
                <th className="py-3 px-4 font-semibold text-right">Uptime</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredNodes.length > 0 ? (
                filteredNodes.map((node) => (
                  <tr
                    key={node.id}
                    className="hover:bg-slate-800/30 transition-colors group"
                  >
                    {/* Node Name */}
                    <td className="py-3.5 px-4 font-mono">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-md bg-[#0b0f19] border border-slate-800 flex items-center justify-center shrink-0">
                          {getNodeIcon(node.type)}
                        </div>
                        <div>
                          <span className="font-bold text-white block">{node.name}</span>
                          <span className="text-[10px] text-slate-500 block">{node.region}</span>
                        </div>
                      </div>
                    </td>

                    {/* Type & Protocol */}
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-200 block capitalize">
                        {node.type.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {node.protocol}
                      </span>
                    </td>

                    {/* Ingress Endpoint */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-sky-400 max-w-[240px] truncate">
                      {node.endpoint}
                      {node.tunnelConfig && (
                        <span className="block text-[10px] text-slate-500 font-sans">
                          via {node.tunnelConfig.hostname}
                        </span>
                      )}
                      {node.meshConfig && (
                        <span className="block text-[10px] text-emerald-400 font-sans">
                          CIDR: {node.meshConfig.meshIp} ({node.meshConfig.peerCount} peers)
                        </span>
                      )}
                      {node.mcpConfig && (
                        <span className="block text-[10px] text-purple-400 font-sans">
                          {node.mcpConfig.tools.length} JSON-RPC tools registered
                        </span>
                      )}
                    </td>

                    {/* Latency */}
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">
                      {node.latencyMs}ms
                    </td>

                    {/* Uptime */}
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                      {node.uptimePercent}%
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {getStatusDisplay(node.status)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onProbeNode(node.id)}
                          title="Probe node latency and comms"
                          className="p-1.5 text-slate-400 hover:text-sky-400 hover:bg-[#0b0f19] rounded-md border border-transparent hover:border-slate-800 transition-colors"
                        >
                          <Activity className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onEditNode(node)}
                          title="Configure node parameters"
                          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-[#0b0f19] rounded-md border border-transparent hover:border-slate-800 transition-colors"
                        >
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onToggleNodeStatus(node.id)}
                          title="Toggle simulated status"
                          className="px-2 py-1 text-[11px] font-mono text-slate-400 hover:text-slate-200 bg-[#0b0f19] hover:bg-slate-800 rounded border border-slate-800 transition-colors"
                        >
                          {node.status === 'online' ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No nodes found matching &quot;{searchQuery}&quot;. Try adjusting your search query or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
