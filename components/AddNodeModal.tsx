'use client';

import React, { useState } from 'react';
import { NetworkNode, NodeType } from '@/lib/types';
import { X, Plus, ShieldCheck, Layers, Server, Cpu, Check } from 'lucide-react';

interface AddNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNode: (node: NetworkNode) => void;
}

export function AddNodeModal({
  isOpen,
  onClose,
  onAddNode,
}: AddNodeModalProps) {
  const [nodeType, setNodeType] = useState<NodeType>('cloudflare_tunnel');
  const [name, setName] = useState('cf-tunnel-eu-west');
  const [region, setRegion] = useState('eu-west (fra)');
  const [endpoint, setEndpoint] = useState('https://ingress-fra.aethermesh.internal');
  const [protocol, setProtocol] = useState('HTTP/2 + QUIC');

  if (!isOpen) return null;

  const handleTypeSelect = (t: NodeType) => {
    setNodeType(t);
    if (t === 'cloudflare_tunnel') {
      setName('cf-tunnel-eu-west');
      setEndpoint('https://ingress-fra.aethermesh.internal');
      setProtocol('HTTP/2 + QUIC');
    } else if (t === 'wireguard_mesh') {
      setName('wg-mesh-peer-03');
      setEndpoint('wireguard://100.64.0.3:51820');
      setProtocol('Noise_IKpsk2 / UDP');
    } else if (t === 'mcp_server') {
      setName('mcp-analytics-srv-02');
      setEndpoint('https://mcp-analytics.aethermesh.internal/v1/sse');
      setProtocol('JSON-RPC 2.0 / SSE');
    } else if (t === 'ai_gateway') {
      setName('ai-gateway-apac-01');
      setEndpoint('https://gateway-apac.aethermesh.internal/v1/chat');
      setProtocol('HTTPS / gRPC Web');
    } else {
      setName('edge-worker-tokyo');
      setEndpoint('https://worker-tokyo.aethermesh.internal');
      setProtocol('V8 Isolate / HTTP');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newNode: NetworkNode = {
      id: `node-${Date.now()}`,
      name: name.trim(),
      type: nodeType,
      status: 'online',
      endpoint: endpoint.trim(),
      protocol: protocol.trim(),
      latencyMs: Math.floor(Math.random() * 25) + 6,
      uptimePercent: 99.98,
      packetsIn: 1200,
      packetsOut: 1150,
      lastPing: 'just now',
      region: region.trim(),
      tunnelConfig:
        nodeType === 'cloudflare_tunnel'
          ? {
              tunnelId: `cf-${Math.random().toString(36).substring(2, 10)}`,
              hostname: endpoint.replace('https://', ''),
              originService: 'http://10.240.0.99:8080',
              zeroTrustPolicy: 'mTLS Enabled',
              warpRouting: true,
            }
          : undefined,
      meshConfig:
        nodeType === 'wireguard_mesh'
          ? {
              meshIp: '100.64.0.3/24',
              listenPort: 51820,
              peerCount: 8,
              mtu: 1420,
              keepaliveSec: 25,
            }
          : undefined,
      mcpConfig:
        nodeType === 'mcp_server'
          ? {
              jsonRpcVersion: '2.0',
              ssePath: '/v1/sse',
              tools: [],
            }
          : undefined,
    };

    onAddNode(newNode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111726] border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-[#090d16] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Add Infrastructure Node to Fabric</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Node Type Selector */}
          <div>
            <label className="block font-semibold text-slate-300 mb-2">Select Node Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'cloudflare_tunnel', label: 'Cloudflare Tunnel' },
                { id: 'wireguard_mesh', label: 'WireGuard Mesh' },
                { id: 'mcp_server', label: 'MCP Server' },
                { id: 'ai_gateway', label: 'AI Gateway' },
                { id: 'edge_worker', label: 'Edge Worker' },
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => handleTypeSelect(t.id as NodeType)}
                  className={`py-2 px-3 rounded-lg border text-center transition-all ${
                    nodeType === t.id
                      ? 'bg-sky-950/60 border-sky-500 text-sky-400 font-semibold'
                      : 'bg-[#0b0f19] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Node Identifier</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Region / Target Host</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                required
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Ingress Endpoint / URL</label>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Protocol Standard</label>
            <input
              type="text"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Provision & Join Mesh</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
