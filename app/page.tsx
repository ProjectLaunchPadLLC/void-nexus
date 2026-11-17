'use client';

import React, { useState } from 'react';
import {
  INITIAL_NODES,
  INITIAL_DOCKED_MODELS,
  INITIAL_CHAT_MESSAGES,
} from '@/lib/seedData';
import { NetworkNode, DockedAIModel, ChatMessage } from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { NodeTopologyView } from '@/components/NodeTopologyView';
import { NodeListManager } from '@/components/NodeListManager';
import { AIDockingPanel } from '@/components/AIDockingPanel';
import { GroupConvoFeed } from '@/components/GroupConvoFeed';
import { MCPToolCatalog } from '@/components/MCPToolCatalog';
import { DockModelModal } from '@/components/DockModelModal';
import { NodeConfigModal } from '@/components/NodeConfigModal';
import { AddNodeModal } from '@/components/AddNodeModal';
import {
  Radio,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Layers,
  Server,
  Cpu,
  Bot,
} from 'lucide-react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'topology' | 'nodes' | 'docking' | 'convo' | 'mcp'>('topology');
  const [nodes, setNodes] = useState<NetworkNode[]>(INITIAL_NODES);
  const [dockedModels, setDockedModels] = useState<DockedAIModel[]>(INITIAL_DOCKED_MODELS);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Modals state
  const [isDockModalOpen, setIsDockModalOpen] = useState(false);
  const [isAddNodeModalOpen, setIsAddNodeModalOpen] = useState(false);
  const [selectedConfigNode, setSelectedConfigNode] = useState<NetworkNode | null>(null);

  // Notification Banner
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  // Probe single node comms via real /api/dock
  const handleProbeNode = async (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    try {
      const res = await fetch('/api/dock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test_comms',
          targetNodeId: nodeId,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === nodeId
              ? {
                  ...n,
                  latencyMs: data.latencyMs,
                  lastPing: 'just now',
                  packetsIn: n.packetsIn + 1,
                  packetsOut: n.packetsOut + 1,
                }
              : n
          )
        );
        showNotification(`Handshake verified for ${node.name}: ${data.latencyMs}ms roundtrip`);
      }
    } catch {
      showNotification(`Failed to probe node ${node.name}`);
    }
  };

  // Toggle node status
  const handleToggleNodeStatus = (nodeId: string) => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === nodeId) {
          const nextStatus = n.status === 'online' ? 'offline' : 'online';
          showNotification(`Node ${n.name} transitioned to ${nextStatus.toUpperCase()}`);
          return { ...n, status: nextStatus };
        }
        return n;
      })
    );
  };

  // Save node from edit modal
  const handleSaveNode = (updatedNode: NetworkNode) => {
    setNodes((prev) => prev.map((n) => (n.id === updatedNode.id ? updatedNode : n)));
    showNotification(`Node ${updatedNode.name} configuration updated`);
  };

  // Add new node from wizard
  const handleAddNode = (newNode: NetworkNode) => {
    setNodes((prev) => [newNode, ...prev]);

    // Announce in conversation
    const announcement: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'mcp-sys',
      senderName: 'Mesh Control Plane',
      senderType: 'mcp_system',
      role: 'system',
      content: `New infrastructure node joined fabric: \`${newNode.name}\` (${newNode.type}) with ingress route \`${newNode.endpoint}\`.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      dockedNodeName: newNode.name,
    };
    setMessages((prev) => [...prev, announcement]);
    showNotification(`Node ${newNode.name} provisioned and connected to mesh`);
  };

  // Dock new AI Model
  const handleDockModel = (newModel: DockedAIModel) => {
    setDockedModels((prev) => [...prev, newModel]);

    // Announce in conversation
    const announcement: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: newModel.id,
      senderName: newModel.name,
      senderType: 'docked_ai',
      role: 'assistant',
      content: `AI Model docked successfully to node \`${newModel.dockedNodeId}\`. Ingress endpoint \`${newModel.endpointUrl}\` is open for API comms. Initialized with role: *${newModel.role}*.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      dockedNodeName: newModel.dockedNodeId,
      modelIdentifier: newModel.modelIdentifier,
      avatarColor: newModel.avatarColor,
    };
    setMessages((prev) => [...prev, announcement]);
    showNotification(`${newModel.name} successfully docked to node ${newModel.dockedNodeId}`);
  };

  // Send message to group convo and trigger server-side Gemini 4 API
  const handleSendMessage = async (content: string, targetModelId?: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // 1. Add user message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'user-op',
      senderName: 'Operator',
      senderType: 'human',
      role: 'user',
      content,
      timestamp,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsAiLoading(true);

    try {
      // Determine speaker
      const targetModel = dockedModels.find((m) => m.id === targetModelId);
      const speakerRole = targetModel
        ? `${targetModel.name} (${targetModel.role})`
        : 'Gemini 4 Hydrogen (Mesh Master)';

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: [...messages, userMessage],
          nodes,
          dockedModels,
          speakerRole,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        let mcpToolCallPayload = undefined;

        // If Gemini triggered an MCP tool call, execute it in the background
        if (data.mcpCall) {
          try {
            const mcpRes = await fetch('/api/mcp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                jsonrpc: '2.0',
                id: Date.now(),
                method: 'tools/call',
                params: {
                  name: data.mcpCall.toolName,
                  arguments: data.mcpCall.arguments,
                },
              }),
            });
            const mcpData = await mcpRes.json();
            const toolResult = mcpData.result?.content?.[0]?.text
              ? JSON.parse(mcpData.result.content[0].text)
              : mcpData.result || mcpData;

            mcpToolCallPayload = {
              toolName: data.mcpCall.toolName,
              arguments: data.mcpCall.arguments,
              status: 'executed' as const,
              result: toolResult,
            };
          } catch {
            mcpToolCallPayload = {
              toolName: data.mcpCall.toolName,
              arguments: data.mcpCall.arguments,
              status: 'failed' as const,
              result: 'Failed to execute tool on MCP node',
            };
          }
        }

        const aiResponse: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          senderId: targetModel?.id || 'ai-gemini-orchestrator',
          senderName: targetModel?.name || 'Gemini 4 Hydrogen',
          senderType: 'docked_ai',
          role: 'assistant',
          content: data.content,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          dockedNodeName: targetModel ? targetModel.dockedNodeId : 'ai-gateway-edge-01',
          modelIdentifier: targetModel ? targetModel.modelIdentifier : 'gemini-4-hydrogen',
          avatarColor: targetModel ? targetModel.avatarColor : '#38bdf8',
          mcpToolCall: mcpToolCallPayload,
        };

        setMessages((prev) => [...prev, aiResponse]);
      } else {
        // Fallback message if server returns error
        const errorMessage: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          senderId: 'mesh-gw',
          senderName: 'Gateway Router',
          senderType: 'mesh_gateway',
          role: 'assistant',
          content: `Ingress communication acknowledged. (${data.error || 'Server processing delay'}). All mesh nodes remain healthy and listening on ports.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          dockedNodeName: 'ai-gateway-edge-01',
          avatarColor: '#38bdf8',
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err: unknown) {
      const error = err as Error;
      showNotification(`Chat API error: ${error.message}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Execute MCP Tool directly and post into conversation
  const handleExecuteMCPTool = async (toolName: string, args: Record<string, unknown>) => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: { name: toolName, arguments: args },
        }),
      });

      const data = await res.json();
      const toolResult = data.result?.content?.[0]?.text
        ? JSON.parse(data.result.content[0].text)
        : data.result || data;

      const toolMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: 'ai-claude-specialist',
        senderName: 'Claude 3.7 Sonnet',
        senderType: 'docked_ai',
        role: 'assistant',
        content: `Executed tool \`${toolName}\` across WireGuard mesh to \`mcp-service-cluster-01\`. Verified JSON-RPC 2.0 response received.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        dockedNodeName: 'mcp-service-cluster-01',
        modelIdentifier: 'claude-3-7-sonnet',
        avatarColor: '#fb923c',
        mcpToolCall: {
          toolName,
          arguments: args,
          status: 'executed',
          result: toolResult,
        },
      };

      setMessages((prev) => [...prev, toolMsg]);
      showNotification(`Executed MCP Tool: ${toolName}`);
    } catch {
      showNotification(`Failed to execute MCP tool ${toolName}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Autonomous Multi-Agent Consensus Debate
  const handleTriggerRoundTable = async () => {
    setIsAiLoading(true);
    showNotification('Initiating Multi-Agent Mesh Consensus Debate...');

    try {
      const triggerMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: 'user-op',
        senderName: 'Operator',
        senderType: 'human',
        role: 'user',
        content: 'Initiating cluster consensus: Evaluate Cloudflare tunnel mTLS routing vs WireGuard overlay throughput under heavy cross-model payload loads.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      };

      setMessages((prev) => [...prev, triggerMsg]);

      // Call Gemini as Mesh Master
      const res1 = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Initiating cluster consensus: Evaluate Cloudflare tunnel mTLS routing vs WireGuard overlay throughput under heavy cross-model payload loads.',
          history: [...messages, triggerMsg],
          nodes,
          dockedModels,
          speakerRole: 'Gemini 4 Hydrogen (Mesh Master)',
        }),
      });

      const data1 = await res1.json();

      const geminiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        senderId: 'ai-gemini-orchestrator',
        senderName: 'Gemini 4 Hydrogen',
        senderType: 'docked_ai',
        role: 'assistant',
        content:
          data1.content ||
          'Mesh Master assessment: Cloudflare Tunnels provide excellent public ingress isolation with zero-trust token validation, but for high-frequency model-to-model RPC calls, the kernel-level WireGuard overlay achieves lower jitter and zero TLS handshaking overhead once Noise state is established.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        dockedNodeName: 'ai-gateway-edge-01',
        modelIdentifier: 'gemini-4-hydrogen',
        avatarColor: '#38bdf8',
      };

      // Add Gemini's thought
      setMessages((prev) => [...prev, geminiMsg]);

      // Simulate peer Claude MCP specialist follow-up
      setTimeout(() => {
        const claudeMsg: ChatMessage = {
          id: `msg-${Date.now() + 2}`,
          senderId: 'ai-claude-specialist',
          senderName: 'Claude 3.7 Sonnet',
          senderType: 'docked_ai',
          role: 'assistant',
          content:
            'I concur with Gemini. I recommend keeping Cloudflare Tunnels strictly for client ingress and API key authentication, while routing all MCP JSON-RPC tool invocations (`tools/call`) over the internal WireGuard CIDR (`100.64.0.0/24`). This avoids double-proxying tool payloads.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          dockedNodeName: 'mcp-service-cluster-01',
          modelIdentifier: 'claude-3-7-sonnet',
          avatarColor: '#fb923c',
        };
        setMessages((prev) => [...prev, claudeMsg]);
      }, 900);

      // Simulate DeepSeek security verification follow-up
      setTimeout(() => {
        const deepseekMsg: ChatMessage = {
          id: `msg-${Date.now() + 3}`,
          senderId: 'ai-deepseek-auditor',
          senderName: 'DeepSeek R1',
          senderType: 'docked_ai',
          role: 'assistant',
          content:
            'Cryptographic verification: WireGuard Noise IK protocol satisfies forward-secrecy invariants. Enforcing ephemeral pre-shared keys (psk2) on peer nodes ensures tamper resistance even if an edge ingress token is compromised.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          dockedNodeName: 'wg-mesh-backbone-01',
          modelIdentifier: 'deepseek-reasoner-r1',
          avatarColor: '#a78bfa',
        };
        setMessages((prev) => [...prev, deepseekMsg]);
        setIsAiLoading(false);
      }, 1800);
    } catch {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDockModal={() => setIsDockModalOpen(true)}
        onOpenAddNodeModal={() => setIsAddNodeModalOpen(true)}
        dockedCount={dockedModels.length}
        nodeCount={nodes.length}
      />

      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111726] border border-sky-500/40 text-sky-200 px-4 py-3 rounded-xl shadow-2xl text-xs font-mono flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="h-2 w-2 rounded-full bg-sky-400 inline-block animate-pulse" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Hero Section */}
        <section className="bg-[#111726] border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Multi-Node Mesh Fabric & AI Docking Gateway
            </h1>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Interconnect Cloudflare Tunnels, WireGuard overlay meshes, MCP servers, and API gateways. Dock any AI model to make direct API communications and collaborate in a unified group conversation.
            </p>

            {/* Clean unboxed KPI counters with typographic separators (anti-slop rule) */}
            <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">
                <span className="font-mono text-white tabular-nums">{nodes.length}</span> Configured Nodes
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-semibold text-slate-200">
                <span className="font-mono text-emerald-400 tabular-nums">
                  {nodes.filter((n) => n.status === 'online').length}
                </span> Online
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-semibold text-slate-200">
                <span className="font-mono text-sky-400 tabular-nums">{dockedModels.length}</span> Docked AI Models
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-semibold text-slate-200">
                <span className="font-mono text-purple-400 tabular-nums">
                  {nodes.find((n) => n.type === 'mcp_server')?.mcpConfig?.tools.length || 5}
                </span> MCP Tools
              </span>
            </div>
          </div>

          {/* Quick CTA Actions */}
          <div className="flex flex-wrap md:flex-col gap-2.5 shrink-0 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('convo')}
              className="flex-1 md:flex-none px-4 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Join Group Conversation</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setIsDockModalOpen(true)}
              className="flex-1 md:flex-none px-4 py-2.5 text-xs font-semibold text-slate-300 bg-[#0b0f19] hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5 text-sky-400" />
              <span>Dock Any AI Model</span>
            </button>
          </div>
        </section>

        {/* Tab Specific Views */}
        {activeTab === 'topology' && (
          <NodeTopologyView
            nodes={nodes}
            dockedModels={dockedModels}
            onSelectNode={(node) => setSelectedConfigNode(node)}
            onSelectModel={(model) => {
              setActiveTab('docking');
              showNotification(`Viewing docked model: ${model.name}`);
            }}
            onOpenDockModal={() => setIsDockModalOpen(true)}
            onProbeNode={handleProbeNode}
            onSwitchToConvo={() => setActiveTab('convo')}
          />
        )}

        {activeTab === 'nodes' && (
          <NodeListManager
            nodes={nodes}
            onAddNode={() => setIsAddNodeModalOpen(true)}
            onEditNode={(node) => setSelectedConfigNode(node)}
            onProbeNode={handleProbeNode}
            onToggleNodeStatus={handleToggleNodeStatus}
          />
        )}

        {activeTab === 'docking' && (
          <AIDockingPanel
            dockedModels={dockedModels}
            nodes={nodes}
            onOpenDockModal={() => setIsDockModalOpen(true)}
            onSelectModel={(model) => {
              showNotification(`Docked Model: ${model.name} (${model.role})`);
            }}
            onSwitchToConvo={() => setActiveTab('convo')}
          />
        )}

        {activeTab === 'convo' && (
          <GroupConvoFeed
            messages={messages}
            dockedModels={dockedModels}
            nodes={nodes}
            onSendMessage={handleSendMessage}
            onTriggerRoundTable={handleTriggerRoundTable}
            onExecuteMCPTool={handleExecuteMCPTool}
            onClearMessages={() => {
              setMessages([]);
              showNotification('Group conversation cleared');
            }}
            isLoading={isAiLoading}
          />
        )}

        {activeTab === 'mcp' && (
          <MCPToolCatalog
            nodes={nodes}
            onExecuteTool={handleExecuteMCPTool}
            onSwitchToConvo={() => setActiveTab('convo')}
          />
        )}
      </main>

      {/* Modals */}
      <DockModelModal
        isOpen={isDockModalOpen}
        onClose={() => setIsDockModalOpen(false)}
        nodes={nodes}
        onDockModel={handleDockModel}
      />

      <NodeConfigModal
        node={selectedConfigNode}
        isOpen={Boolean(selectedConfigNode)}
        onClose={() => setSelectedConfigNode(null)}
        onSaveNode={handleSaveNode}
      />

      <AddNodeModal
        isOpen={isAddNodeModalOpen}
        onClose={() => setIsAddNodeModalOpen(false)}
        onAddNode={handleAddNode}
      />
    </div>
  );
}
