'use client';

import React, { useState } from 'react';
import { Canvas, CanvasEvent, Participant } from '@/lib/events/types';
import { X, GitFork, Sparkles, Check } from 'lucide-react';

interface BranchCanvasModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentCanvas: Canvas;
  recentEvents: CanvasEvent[];
  onCanvasCreated: (newCanvas: Canvas) => void;
}

export function BranchCanvasModal({
  isOpen,
  onClose,
  parentCanvas,
  recentEvents,
  onCanvasCreated,
}: BranchCanvasModalProps) {
  const [title, setTitle] = useState('');
  const [researchQuestion, setResearchQuestion] = useState('');
  const [discoveryRationale, setDiscoveryRationale] = useState('');
  const [selectedSourceEventIds, setSelectedSourceEventIds] = useState<string[]>([]);
  const [initiatorName, setInitiatorName] = useState('Operator');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleEventSelection = (eventId: string) => {
    setSelectedSourceEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const initiator: Participant = {
        id: `participant-${Date.now().toString(36)}`,
        name: initiatorName,
        type: 'human',
        role: 'Research Initiator',
        avatarColor: '#38bdf8',
      };

      const res = await fetch('/api/v1/canvases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: researchQuestion.trim() || title.trim(),
          parentCanvasId: parentCanvas.id,
          sourceEventIds: selectedSourceEventIds,
          initiator,
          researchQuestion: researchQuestion.trim(),
          discoveryRationale: discoveryRationale.trim(),
          tags: ['research', 'branch', 'autonomous'],
        }),
      });

      const data = await res.json();
      if (res.ok && data.canvas) {
        onCanvasCreated(data.canvas);
        onClose();
      } else {
        alert(data.error || 'Failed to branch canvas');
      }
    } catch (err: unknown) {
      const error = err as Error;
      alert(`Error creating canvas branch: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111726] border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-[#090d16] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitFork className="h-4 w-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">
              Branch New Research Canvas (<span className="font-mono text-purple-300">discovery.initiated</span>)
            </h3>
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
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-slate-800 text-slate-400">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block">
              Originating Parent Canvas
            </span>
            <span className="font-bold text-white block mt-0.5">{parentCanvas.title}</span>
            <span className="font-mono text-[10px] text-sky-400">{parentCanvas.id}</span>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              New Canvas Title
            </label>
            <input
              type="text"
              placeholder="e.g. Research: WireGuard Noise Protocol Rekeying Overhead"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Hypothesis or Driving Research Question
            </label>
            <textarea
              placeholder="e.g. Can ephemeral pre-shared key handshakes be performed asynchronously without packet buffering latency?"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              rows={3}
              required
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-purple-500 font-mono text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Discovery Rationale (Why initiate this branch?)
            </label>
            <textarea
              placeholder="Explain what was discovered in the parent discussion that warrants its own investigation..."
              value={discoveryRationale}
              onChange={(e) => setDiscoveryRationale(e.target.value)}
              rows={2}
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-purple-500 text-xs"
            />
          </div>

          {/* Select Evidence Source Events */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Select Originating Evidence Events ({selectedSourceEventIds.length} selected)
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto bg-[#0b0f19] p-2 rounded-lg border border-slate-800">
              {recentEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => toggleEventSelection(evt.id)}
                  className={`p-2 rounded cursor-pointer transition-colors text-[11px] ${
                    selectedSourceEventIds.includes(evt.id)
                      ? 'bg-purple-950/60 border border-purple-600/80 text-white'
                      : 'bg-[#111726] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mb-0.5">
                    <span>{evt.participant.name} ({evt.seq})</span>
                    <span>{evt.id}</span>
                  </div>
                  <p className="line-clamp-1">{evt.content}</p>
                </div>
              ))}
            </div>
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
              disabled={isSubmitting || !title.trim()}
              className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isSubmitting ? 'Creating Branch...' : 'Branch Research Canvas'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
