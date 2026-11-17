'use client';

import React from 'react';
import { Network, Plus, Radio } from 'lucide-react';

interface NavbarProps {
  activeTab: 'topology' | 'nodes' | 'docking' | 'convo' | 'mcp';
  setActiveTab: (tab: 'topology' | 'nodes' | 'docking' | 'convo' | 'mcp') => void;
  onOpenDockModal: () => void;
  onOpenAddNodeModal: () => void;
  dockedCount: number;
  nodeCount: number;
}

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenDockModal,
  onOpenAddNodeModal,
  dockedCount,
  nodeCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#090d16]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600/20 text-sky-400 border border-sky-500/30">
            <Network className="h-5 w-5" />
          </div>
          <button
            onClick={() => setActiveTab('topology')}
            className="text-left font-bold text-lg tracking-tight text-white hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            AetherMesh
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            onClick={() => setActiveTab('topology')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'topology'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Network Topology
          </button>
          <button
            onClick={() => setActiveTab('nodes')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'nodes'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Node Matrix ({nodeCount})
          </button>
          <button
            onClick={() => setActiveTab('docking')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'docking'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            AI Docking Hub ({dockedCount})
          </button>
          <button
            onClick={() => setActiveTab('convo')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'convo'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Group Convo
          </button>
          <button
            onClick={() => setActiveTab('mcp')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'mcp'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            MCP Tools
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenAddNodeModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Node
          </button>
          <button
            onClick={onOpenDockModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm shadow-sky-600/30 transition-colors whitespace-nowrap shrink-0"
          >
            <Radio className="h-3.5 w-3.5" />
            Dock AI Model
          </button>
        </div>
      </div>
    </header>
  );
}
