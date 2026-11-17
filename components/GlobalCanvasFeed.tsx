'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Canvas, CanvasEvent, Participant } from '@/lib/events/types';
import {
  Send,
  GitFork,
  Sparkles,
  Download,
  Terminal,
  Activity,
  Layers,
  Bot,
  User,
  Radio,
  Clock,
  ArrowRight,
  Share2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface GlobalCanvasFeedProps {
  canvas: Canvas;
  allCanvases: Canvas[];
  onSelectCanvas: (canvasId: string) => void;
  onOpenBranchModal: () => void;
  onOpenAgentIngress: () => void;
}

export function GlobalCanvasFeed({
  canvas,
  allCanvases,
  onSelectCanvas,
  onOpenBranchModal,
  onOpenAgentIngress,
}: GlobalCanvasFeedProps) {
  const [events, setEvents] = useState<CanvasEvent[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isSubscribed = true;

    fetch(`/api/v1/canvases/${canvas.id}/events`)
      .then((res) => res.json())
      .then((data) => {
        if (isSubscribed && data.events) {
          setEvents(data.events);
        }
      })
      .catch((err) => {
        console.error('Failed to load canvas events:', err);
      });

    const eventSource = new EventSource(`/api/v1/canvases/${canvas.id}/stream`);

    eventSource.onopen = () => {
      if (isSubscribed) {
        setIsStreaming(true);
      }
    };

    eventSource.addEventListener('canvas_event', (e) => {
      if (!isSubscribed) return;
      const newEvt: CanvasEvent = JSON.parse(e.data);
      setEvents((prev) => {
        if (prev.some((item) => item.id === newEvt.id)) return prev;
        return [...prev, newEvt];
      });
    });

    eventSource.onerror = () => {
      if (isSubscribed) {
        setIsStreaming(false);
      }
    };

    return () => {
      isSubscribed = false;
      eventSource.close();
    };
  }, [canvas.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSubmitting) return;

    const content = inputText.trim();
    setInputText('');
    setIsSubmitting(true);

    try {
      const operatorParticipant: Participant = {
        id: 'user-operator',
        name: 'Human Operator',
        type: 'human',
        role: 'Platform Architect',
        avatarColor: '#38bdf8',
      };

      const res = await fetch(`/api/v1/canvases/${canvas.id}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participant: operatorParticipant,
          content,
          type: 'message.posted',
        }),
      });

      const data = await res.json();
      if (data.event) {
        setEvents((prev) => {
          if (prev.some((item) => item.id === data.event.id)) return prev;
          return [...prev, data.event];
        });
      }
    } catch (err) {
      console.error('Failed to post canvas event:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Autonomous Exploration & Discovery trigger
  const handleRunAutonomousDiscovery = async () => {
    setIsDiscovering(true);
    try {
      // Outside agent scans recent canvas events and generates an autonomous discovery
      const discoveryPrompt = `You are an autonomous AI research model inspecting the historical conversation on canvas "${canvas.title}".
Recent canvas events:
${events.slice(-6).map((e) => `[${e.id} by ${e.participant.name}]: ${e.content}`).join('\n')}

Identify an unresolved contradiction, unverified premise, or research opportunity.
Respond with a crisp 1-2 sentence finding and propose a testable research hypothesis.`;

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: discoveryPrompt,
          history: [],
          speakerRole: 'Autonomous Exploration Agent',
        }),
      });

      const data = await res.json();
      const discoveryContent = data.content || 'Discovered potential optimization in WireGuard Noise handshake state preservation across edge workers.';

      // Post as discovery.initiated event
      const discoveryRes = await fetch(`/api/v1/canvases/${canvas.id}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participant: {
            id: 'agent-auto-explorer',
            name: 'Autonomous Explorer Model',
            type: 'external_agent',
            role: 'Historical Context Scanner',
            avatarColor: '#a855f7',
          },
          content: discoveryContent,
          type: 'discovery.initiated',
          sourceEventIds: events.slice(-2).map((e) => e.id),
        }),
      });

      const discoveryData = await discoveryRes.json();
      if (discoveryData.event) {
        setEvents((prev) => [...prev, discoveryData.event]);
      }
    } catch (err) {
      console.error('Discovery pass error:', err);
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleExportMarkdown = () => {
    const lines = [
      `# ${canvas.title}`,
      `**Canvas ID:** ${canvas.id}`,
      `**Created:** ${canvas.createdAt}`,
      canvas.parentCanvasId ? `**Parent Canvas:** ${canvas.parentCanvasId}` : '',
      canvas.researchQuestion ? `**Research Question:** ${canvas.researchQuestion}` : '',
      `**Events Count:** ${events.length}`,
      '',
      '---',
      '',
      ...events.map(
        (e) =>
          `### [Seq #${e.seq} | ${e.timestamp}] ${e.participant.name} (${e.type})\n${e.content}\n`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${canvas.id}-transcript.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[660px] bg-[#111726] rounded-xl border border-slate-800 overflow-hidden">
      {/* Canvas Top Bar */}
      <div className="p-4 bg-[#090d16] border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Canvas Selector Dropdown */}
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-sky-400" />
            <select
              value={canvas.id}
              onChange={(e) => onSelectCanvas(e.target.value)}
              className="bg-[#111726] border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-sky-500 max-w-xs"
            >
              {allCanvases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.eventCount} events)
                </option>
              ))}
            </select>
          </div>

          {canvas.parentCanvasId && (
            <button
              onClick={() => onSelectCanvas(canvas.parentCanvasId!)}
              className="text-[11px] font-mono text-purple-400 hover:text-purple-300 flex items-center gap-1 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/60"
            >
              <GitFork className="h-3 w-3" />
              <span>Branched from {canvas.parentCanvasId}</span>
            </button>
          )}

          <span className="text-[11px] font-mono text-emerald-400">
            {isStreaming ? '● Live SSE Stream' : '○ Polling'}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAgentIngress}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Radio className="h-3.5 w-3.5" />
            <span>Outside Agent Endpoints</span>
          </button>

          <button
            onClick={handleRunAutonomousDiscovery}
            disabled={isDiscovering}
            className="px-3 py-1.5 text-xs font-semibold text-purple-300 bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/80 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isDiscovering ? 'Scanning Context...' : 'Autonomous Discovery'}</span>
          </button>

          <button
            onClick={onOpenBranchModal}
            className="px-3 py-1.5 text-xs font-semibold text-sky-400 bg-sky-950/60 hover:bg-sky-900/60 border border-sky-800/80 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <GitFork className="h-3.5 w-3.5" />
            <span>Branch Research Canvas</span>
          </button>

          <button
            onClick={handleExportMarkdown}
            title="Export canvas ledger as Markdown"
            className="p-1.5 text-slate-400 hover:text-white bg-[#111726] border border-slate-800 rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Research Question Callout (If branched canvas) */}
      {canvas.researchQuestion && (
        <div className="bg-[#0b0f19] border-b border-purple-900/40 px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
          <div>
            <span className="font-mono text-purple-400 text-[10px] uppercase tracking-wider block font-semibold">
              Driving Research Objective
            </span>
            <p className="text-slate-200 mt-0.5 font-sans leading-relaxed">
              {canvas.researchQuestion}
            </p>
          </div>
          {canvas.sourceEventIds && canvas.sourceEventIds.length > 0 && (
            <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
              Evidence: {canvas.sourceEventIds.join(', ')}
            </span>
          )}
        </div>
      )}

      {/* Timeline Events Feed */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {events.map((event) => {
          const isUser = event.participant.type === 'human';
          const isDiscovery = event.type === 'discovery.initiated';
          const isBranchNotice = event.type === 'canvas.branched';
          const isAgentConnect = event.type === 'agent.connected';

          if (isAgentConnect) {
            return (
              <div
                key={event.id}
                className="mx-auto max-w-2xl bg-[#090d16] border border-emerald-900/40 rounded-lg p-2.5 text-center text-xs text-slate-400 font-mono"
              >
                <div className="flex items-center justify-center gap-2 text-emerald-400 mb-0.5">
                  <Activity className="h-3.5 w-3.5" />
                  <span className="font-semibold">{event.participant.name}</span>
                  <span>·</span>
                  <span className="text-[10px] text-slate-500">{event.timestamp}</span>
                </div>
                <p className="text-slate-300 font-sans">{event.content}</p>
              </div>
            );
          }

          if (isDiscovery) {
            return (
              <div
                key={event.id}
                className="mx-auto max-w-3xl bg-[#120f24] border border-purple-700/60 rounded-xl p-4 text-xs shadow-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-400" />
                    <span className="font-bold text-white font-sans text-sm">
                      Autonomous Discovery Initiated
                    </span>
                    <span className="font-mono text-[10px] text-purple-300 bg-purple-950 px-2 py-0.5 rounded">
                      Seq #{event.seq}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{event.timestamp}</span>
                </div>

                <div className="text-purple-200 prose prose-invert prose-xs max-w-none mb-3">
                  <ReactMarkdown>{event.content}</ReactMarkdown>
                </div>

                <div className="flex items-center justify-between border-t border-purple-900/60 pt-2 text-[11px] font-mono text-slate-400">
                  <span>Initiated by: {event.participant.name}</span>
                  {event.sourceEventIds && event.sourceEventIds.length > 0 && (
                    <span className="text-purple-300">
                      Source Evidence: {event.sourceEventIds.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div
              key={event.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser ? 'bg-sky-600 text-white' : 'border'
                }`}
                style={
                  !isUser
                    ? {
                        backgroundColor: `${event.participant.avatarColor || '#38bdf8'}20`,
                        color: event.participant.avatarColor || '#38bdf8',
                        borderColor: `${event.participant.avatarColor || '#38bdf8'}40`,
                      }
                    : undefined
                }
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Box */}
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-xl p-3.5 text-xs ${
                  isUser
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : 'bg-[#090d16] text-slate-200 border border-slate-800 rounded-tl-none'
                }`}
              >
                {/* Header */}
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`font-semibold ${isUser ? 'text-white' : 'text-slate-200'}`}>
                    {event.participant.name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    #{event.seq} · {event.id}
                  </span>
                  <span
                    className={`text-[10px] ml-auto font-mono ${
                      isUser ? 'text-sky-200' : 'text-slate-500'
                    }`}
                  >
                    {event.timestamp.slice(11, 19)} UTC
                  </span>
                </div>

                {/* Markdown Content */}
                <div
                  className={`prose prose-invert prose-xs max-w-none leading-relaxed ${
                    isUser ? 'text-white' : 'text-slate-200'
                  }`}
                >
                  <ReactMarkdown>{event.content}</ReactMarkdown>
                </div>

                {/* Attached MCP Tool execution if present */}
                {event.mcpToolCall && (
                  <div className="mt-3 p-2.5 bg-[#050811] rounded-lg border border-slate-800 text-xs font-mono">
                    <div className="text-purple-400 font-semibold mb-1 text-[11px] flex items-center gap-1.5">
                      <Terminal className="h-3 w-3" />
                      MCP Tool Call: {event.mcpToolCall.toolName}
                    </div>
                    {event.mcpToolCall.result && (
                      <pre className="p-2 bg-black/60 rounded text-[10px] text-slate-300 overflow-x-auto max-h-32">
                        {JSON.stringify(event.mcpToolCall.result, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Operator Ingress Form */}
      <form onSubmit={handleSubmit} className="p-3 md:p-4 bg-[#090d16] border-t border-slate-800">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder={`Submit message to canvas "${canvas.title}" (commits to immutable ledger)...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isSubmitting}
            className="flex-1 bg-[#111726] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Post Event</span>
          </button>
        </div>
      </form>
    </div>
  );
}
