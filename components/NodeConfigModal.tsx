'use client';

import React, { useState } from 'react';
import { NetworkNode } from '@/lib/types';
import { X, Settings, ShieldCheck, Layers, Cpu, Check } from 'lucide-react';

interface NodeConfigModalProps {
  node: NetworkNode | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveNode: (updatedNode: NetworkNode) => void;
}

interface NodeConfigFormProps {
  node: NetworkNode;
  onClose: () => void;
  onSaveNode: (updatedNode: NetworkNode) => void;
}

function NodeConfigForm({ node, onClose, onSaveNode }: NodeConfigFormProps) {
  const [formData, setFormData] = useState<NetworkNode>(() => JSON.parse(JSON.stringify(node)));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNode(formData);
    onClose();
  };

  return (
    <div className="bg-[#111726] border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
      {/* Modal Header */}
      <div className="p-4 bg-[#090d16] border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-white">
            Configure Node: <span className="font-mono text-sky-300">{formData.name}</span>
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Modal Form */}
      <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Node Identifier</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Region / Deployment</label>
            <input
              type="text"
              value={formData.region}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Public Ingress / Endpoint URL</label>
          <input
            type="text"
            value={formData.endpoint}
            onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
            required
            className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Network Protocol</label>
          <input
            type="text"
            value={formData.protocol}
            onChange={(e) => setFormData({ ...formData, protocol: e.target.value })}
            required
            className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Cloudflare Tunnel Specific Configuration */}
        {formData.tunnelConfig && (
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-amber-900/40 space-y-3">
            <span className="font-semibold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Cloudflare Tunnel Ingress Parameters
            </span>
            <div>
              <label className="block text-slate-400 mb-1">Tunnel UUID</label>
              <input
                type="text"
                value={formData.tunnelConfig.tunnelId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tunnelConfig: { ...formData.tunnelConfig!, tunnelId: e.target.value },
                  })
                }
                className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 font-mono text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Origin Service URL</label>
              <input
                type="text"
                value={formData.tunnelConfig.originService}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tunnelConfig: { ...formData.tunnelConfig!, originService: e.target.value },
                  })
                }
                className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 font-mono text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Zero Trust Access Policy</label>
              <input
                type="text"
                value={formData.tunnelConfig.zeroTrustPolicy}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tunnelConfig: { ...formData.tunnelConfig!, zeroTrustPolicy: e.target.value },
                  })
                }
                className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* WireGuard Mesh Specific Configuration */}
        {formData.meshConfig && (
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-emerald-900/40 space-y-3">
            <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              WireGuard Mesh Parameters
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Mesh IP CIDR</label>
                <input
                  type="text"
                  value={formData.meshConfig.meshIp}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meshConfig: { ...formData.meshConfig!, meshIp: e.target.value },
                    })
                  }
                  className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 font-mono text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Listen Port</label>
                <input
                  type="number"
                  value={formData.meshConfig.listenPort}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meshConfig: {
                        ...formData.meshConfig!,
                        listenPort: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 font-mono text-slate-200 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* AI Gateway Specific Configuration */}
        {formData.gatewayConfig && (
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-sky-900/40 space-y-3">
            <span className="font-semibold text-sky-400 flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5" />
              AI Gateway Routing Parameters
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Rate Limit (req/min)</label>
                <input
                  type="number"
                  value={formData.gatewayConfig.rateLimitPerMin}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gatewayConfig: {
                        ...formData.gatewayConfig!,
                        rateLimitPerMin: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 font-mono text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Routing Strategy</label>
                <select
                  value={formData.gatewayConfig.routingStrategy}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gatewayConfig: {
                        ...formData.gatewayConfig!,
                        routingStrategy: e.target.value as 'lowest_latency' | 'round_robin' | 'cost_optimized',
                      },
                    })
                  }
                  className="w-full bg-[#111726] border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
                >
                  <option value="lowest_latency">Lowest Latency</option>
                  <option value="round_robin">Round Robin</option>
                  <option value="cost_optimized">Cost Optimized</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Submit Actions */}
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
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function NodeConfigModal({
  node,
  isOpen,
  onClose,
  onSaveNode,
}: NodeConfigModalProps) {
  if (!isOpen || !node) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <NodeConfigForm key={node.id} node={node} onClose={onClose} onSaveNode={onSaveNode} />
    </div>
  );
}
