'use client';

import React, { useState } from 'react';
import { DockedAIModel, NetworkNode } from '@/lib/types';
import { X, Bot, Radio, Cpu, Check } from 'lucide-react';

interface DockModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: NetworkNode[];
  onDockModel: (model: DockedAIModel) => void;
}

export function DockModelModal({
  isOpen,
  onClose,
  nodes,
  onDockModel,
}: DockModelModalProps) {
  const [provider, setProvider] = useState<'google' | 'anthropic' | 'openai' | 'deepseek' | 'meta' | 'custom'>('openai');
  const [name, setName] = useState('GPT-4o Reasoning Hub');
  const [modelIdentifier, setModelIdentifier] = useState('gpt-4o');
  const [dockedNodeId, setDockedNodeId] = useState(nodes[0]?.id || 'node-gw-4');
  const [role, setRole] = useState('High-throughput Synthesis Agent');
  const [endpointUrl, setEndpointUrl] = useState('https://api.openai.com/v1/chat/completions');
  const [apiKeyHeaderName, setApiKeyHeaderName] = useState('Authorization');
  const [systemPrompt, setSystemPrompt] = useState(
    'You are a docked reasoning agent in the AetherMesh network. You assist with packet routing, zero-trust verification, and collaborating with peer models in the group conversation.'
  );

  if (!isOpen) return null;

  const handleProviderSelect = (p: 'google' | 'anthropic' | 'openai' | 'deepseek' | 'meta' | 'custom') => {
    setProvider(p);
    if (p === 'google') {
      setName('Gemini 4 Argon');
      setModelIdentifier('gemini-4-argon');
      setEndpointUrl('/api/gemini/chat');
      setRole('Deep Reasoning Engine');
    } else if (p === 'anthropic') {
      setName('Claude 3.7 Sonnet');
      setModelIdentifier('claude-3-7-sonnet-20250219');
      setEndpointUrl('https://api.anthropic.com/v1/messages');
      setRole('MCP Systems Engineer');
    } else if (p === 'openai') {
      setName('GPT-4o Mini Edge');
      setModelIdentifier('gpt-4o-mini');
      setEndpointUrl('https://api.openai.com/v1/chat/completions');
      setRole('Fast Response Dispatcher');
    } else if (p === 'deepseek') {
      setName('DeepSeek V3');
      setModelIdentifier('deepseek-chat');
      setEndpointUrl('https://api.deepseek.com/v1/chat/completions');
      setRole('Algorithmic Consensus Arbiter');
    } else if (p === 'meta') {
      setName('Llama 3.3 70B Local');
      setModelIdentifier('meta-llama/llama-3.3-70b-instruct');
      setEndpointUrl('http://localhost:11434/v1/chat/completions');
      setRole('Local Hardware Node Agent');
    } else {
      setName('Custom REST Endpoint');
      setModelIdentifier('custom-llm-v1');
      setEndpointUrl('https://custom-ai.internal/v1');
      setRole('Domain Expert');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !modelIdentifier.trim()) return;

    const colors = ['#38bdf8', '#fb923c', '#a78bfa', '#34d399', '#f472b6', '#fbbf24'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newModel: DockedAIModel = {
      id: `ai-docked-${Date.now()}`,
      name: name.trim(),
      provider,
      modelIdentifier: modelIdentifier.trim(),
      dockedNodeId,
      role: role.trim(),
      status: 'docked',
      endpointUrl: endpointUrl.trim(),
      apiKeyHeaderName: apiKeyHeaderName.trim(),
      systemPrompt: systemPrompt.trim(),
      avatarColor: randomColor,
      latencyMs: Math.floor(Math.random() * 20) + 10,
      totalCalls: 1,
    };

    onDockModel(newModel);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111726] border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 bg-[#090d16] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Dock Any AI Model to Network Node</h3>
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
          {/* Provider Selection */}
          <div>
            <label className="block font-semibold text-slate-300 mb-2">
              Select Model Provider
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'google', label: 'Google GenAI' },
                { id: 'anthropic', label: 'Anthropic' },
                { id: 'openai', label: 'OpenAI' },
                { id: 'deepseek', label: 'DeepSeek' },
                { id: 'meta', label: 'Llama / Ollama' },
                { id: 'custom', label: 'Custom HTTP' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() =>
                    handleProviderSelect(
                      p.id as 'google' | 'anthropic' | 'openai' | 'deepseek' | 'meta' | 'custom'
                    )
                  }
                  className={`py-2 px-3 rounded-lg border text-center transition-all ${
                    provider === p.id
                      ? 'bg-sky-950/60 border-sky-500 text-sky-400 font-semibold'
                      : 'bg-[#0b0f19] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Model Identifier
              </label>
              <input
                type="text"
                value={modelIdentifier}
                onChange={(e) => setModelIdentifier(e.target.value)}
                required
                className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Node to Dock Into */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Target Node to Dock Into
            </label>
            <select
              value={dockedNodeId}
              onChange={(e) => setDockedNodeId(e.target.value)}
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name} ({n.type} · {n.latencyMs}ms)
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Routes API traffic through this node&apos;s Cloudflare tunnel or WireGuard overlay
            </span>
          </div>

          {/* Role & Directive */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Group Conversation Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* API Comms Endpoint */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              API Comms Endpoint URL
            </label>
            <input
              type="text"
              value={endpointUrl}
              onChange={(e) => setEndpointUrl(e.target.value)}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* System Prompt */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Docking Directive / System Prompt
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={3}
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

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
              <span>Complete AI Docking</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
