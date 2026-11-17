'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, DockedAIModel, NetworkNode, MCPToolCallPayload } from '@/lib/types';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Wrench,
  Trash2,
  Download,
  Terminal,
  Activity,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface GroupConvoFeedProps {
  messages: ChatMessage[];
  dockedModels: DockedAIModel[];
  nodes: NetworkNode[];
  onSendMessage: (content: string, targetModelId?: string) => Promise<void>;
  onTriggerRoundTable: () => Promise<void>;
  onExecuteMCPTool: (toolName: string, args: Record<string, unknown>) => Promise<void>;
  onClearMessages: () => void;
  isLoading: boolean;
}

export function GroupConvoFeed({
  messages,
  dockedModels,
  nodes,
  onSendMessage,
  onTriggerRoundTable,
  onExecuteMCPTool,
  onClearMessages,
  isLoading,
}: GroupConvoFeedProps) {
  const [inputText, setInputText] = useState('');
  const [selectedMention, setSelectedMention] = useState<string>('all');
  const [showToolDrawer, setShowToolDrawer] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText.trim();
    setInputText('');
    await onSendMessage(text, selectedMention === 'all' ? undefined : selectedMention);
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isLoading) return;
    await onSendMessage(prompt);
  };

  const handleExportChat = () => {
    const markdown = messages
      .map(
        (m) =>
          `### [${m.timestamp}] ${m.senderName} (${m.role})\n${m.content}\n${
            m.mcpToolCall
              ? `\n\`\`\`json\n// MCP Tool: ${m.mcpToolCall.toolName}\n${JSON.stringify(
                  m.mcpToolCall.result,
                  null,
                  2
                )}\n\`\`\`\n`
              : ''
          }`
      )
      .join('\n---\n\n');

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aethermesh-convo-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[640px] bg-[#111726] rounded-xl border border-slate-800 overflow-hidden">
      {/* Top Convo Room Header */}
      <div className="p-4 bg-[#090d16] border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white tracking-tight">
              AetherMesh Fabric Group Conversation
            </h2>
            <span className="text-[11px] font-mono text-emerald-400">
              ● {dockedModels.length} Models Docked
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Unified multi-agent comms channel linked via Cloudflare Tunnels, WireGuard mesh, and MCP tool servers
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTriggerRoundTable}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs font-semibold text-sky-400 bg-sky-950/60 hover:bg-sky-900/60 border border-sky-800/80 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Multi-Agent Consensus</span>
          </button>

          <button
            onClick={() => setShowToolDrawer(!showToolDrawer)}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#111726] hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Wrench className="h-3.5 w-3.5 text-purple-400" />
            <span>MCP Tool Actions</span>
          </button>

          <button
            onClick={handleExportChat}
            title="Export chat transcript as Markdown"
            className="p-1.5 text-slate-400 hover:text-slate-200 bg-[#111726] hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            onClick={onClearMessages}
            title="Clear chat history"
            className="p-1.5 text-slate-400 hover:text-rose-400 bg-[#111726] hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Optional MCP Quick Action Drawer */}
      {showToolDrawer && (
        <div className="bg-[#0b0f19] border-b border-slate-800 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-mono text-[11px] mr-2">Quick MCP Invocation:</span>
          <button
            onClick={() =>
              onExecuteMCPTool('fetch_node_metrics', {
                nodeId: 'cf-tunnel-prod-us-east',
                metric: 'latency',
              })
            }
            className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 font-mono text-[11px] transition-colors"
          >
            fetch_node_metrics(cf-tunnel)
          </button>
          <button
            onClick={() =>
              onExecuteMCPTool('query_vector_memory', {
                query: 'Cloudflare mTLS ingress architecture',
                topK: 2,
              })
            }
            className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 font-mono text-[11px] transition-colors"
          >
            query_vector_memory(mTLS)
          </button>
          <button
            onClick={() =>
              onExecuteMCPTool('cloudflare_tunnel_route', {
                tunnelId: '8f7a9321-cf01-49b2-991b-d12847a9ef33',
                servicePath: 'http://10.240.0.14:8080',
              })
            }
            className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 font-mono text-[11px] transition-colors"
          >
            cloudflare_tunnel_route()
          </button>
          <button
            onClick={() =>
              onExecuteMCPTool('execute_mesh_rpc', {
                targetPeer: '100.64.0.1',
                command: 'verify_handshake',
              })
            }
            className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 font-mono text-[11px] transition-colors"
          >
            execute_mesh_rpc(Noise)
          </button>
        </div>
      )}

      {/* Chat Messages Feed Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          const isSystem = message.senderType === 'mcp_system';

          if (isSystem) {
            return (
              <div
                key={message.id}
                className="mx-auto max-w-2xl bg-[#0b0f19] border border-slate-800 rounded-lg p-2.5 text-center text-xs text-slate-400 font-mono"
              >
                <div className="flex items-center justify-center gap-1.5 text-slate-400 mb-0.5">
                  <Activity className="h-3.5 w-3.5 text-sky-400" />
                  <span className="font-semibold text-slate-300">{message.senderName}</span>
                  <span>·</span>
                  <span className="text-[10px]">{message.timestamp}</span>
                </div>
                <p className="text-slate-300 font-sans">{message.content}</p>
              </div>
            );
          }

          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${
                isUser ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-sky-600 text-white'
                    : 'border'
                }`}
                style={
                  !isUser
                    ? {
                        backgroundColor: `${message.avatarColor || '#38bdf8'}20`,
                        color: message.avatarColor || '#38bdf8',
                        borderColor: `${message.avatarColor || '#38bdf8'}40`,
                      }
                    : undefined
                }
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Bubble Container */}
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-xl p-3.5 text-xs ${
                  isUser
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : 'bg-[#090d16] text-slate-200 border border-slate-800 rounded-tl-none'
                }`}
              >
                {/* Header metadata */}
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`font-semibold ${
                      isUser ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {message.senderName}
                  </span>
                  {!isUser && message.dockedNodeName && (
                    <span className="text-[10px] font-mono text-slate-400">
                      via {message.dockedNodeName}
                    </span>
                  )}
                  <span
                    className={`text-[10px] ml-auto font-mono ${
                      isUser ? 'text-sky-200' : 'text-slate-500'
                    }`}
                  >
                    {message.timestamp}
                  </span>
                </div>

                {/* Content body with Markdown */}
                <div
                  className={`prose prose-invert prose-xs max-w-none leading-relaxed ${
                    isUser ? 'text-white' : 'text-slate-200'
                  }`}
                >
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>

                {/* If message executed an MCP tool, display the structured tool card */}
                {message.mcpToolCall && (
                  <div className="mt-3 p-3 bg-[#050811] rounded-lg border border-slate-800/80 text-xs font-mono">
                    <div className="flex items-center justify-between text-purple-400 mb-1.5 font-semibold text-[11px]">
                      <span className="flex items-center gap-1.5">
                        <Terminal className="h-3 w-3" />
                        MCP Tool Execution: {message.mcpToolCall.toolName}
                      </span>
                      <span className="text-emerald-400 text-[10px]">
                        Status: {message.mcpToolCall.status}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 mb-1">
                      Arguments: {JSON.stringify(message.mcpToolCall.arguments)}
                    </div>

                    {message.mcpToolCall.result && (
                      <pre className="p-2 bg-[#000000]/60 rounded text-[10px] text-slate-300 overflow-x-auto max-h-36">
                        {typeof message.mcpToolCall.result === 'string'
                          ? message.mcpToolCall.result
                          : JSON.stringify(message.mcpToolCall.result, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-sky-950/60 border border-sky-800/60 text-sky-400 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 animate-pulse" />
            </div>
            <div className="p-3 bg-[#090d16] border border-slate-800 rounded-xl text-xs text-slate-400 flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 animate-spin text-sky-400" />
              <span>Routing prompt through AI Gateway and synthesizing mesh response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-[#090d16] border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto text-[11px] whitespace-nowrap">
        <span className="text-slate-500 font-medium">Quick Prompts:</span>
        {[
          'Inspect Cloudflare Tunnel ingress latency',
          'Run WireGuard mesh handshake check',
          'Search vector memory for cluster schema',
          'Consensus debate on AI Gateway rate limits',
        ].map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleQuickPrompt(prompt)}
            disabled={isLoading}
            className="px-2.5 py-1 bg-[#111726] hover:bg-slate-800 text-slate-300 rounded border border-slate-800 hover:border-slate-700 transition-colors disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Input Form */}
      <form onSubmit={handleSubmit} className="p-3 md:p-4 bg-[#090d16] border-t border-slate-800">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Direct Address Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400">Address:</span>
            <select
              value={selectedMention}
              onChange={(e) => setSelectedMention(e.target.value)}
              className="bg-[#111726] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-sky-400 focus:outline-none focus:border-sky-500"
            >
              <option value="all">@All Docked Models</option>
              {dockedModels.map((m) => (
                <option key={m.id} value={m.id}>
                  @{m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Text Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Ask the group, query an MCP tool, or prompt the mesh..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
              className="w-full bg-[#111726] border border-slate-800 rounded-lg pl-3 pr-10 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 disabled:opacity-50"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5 shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
