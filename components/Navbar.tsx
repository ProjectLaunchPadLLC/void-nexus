'use client';

import React from 'react';
import { Network, GitFork, Radio, Layers, Server } from 'lucide-react';

interface NavbarProps {
  activeTab: 'canvas' | 'agents' | 'topology' | 'nodes' | 'mcp';
  setActiveTab: (tab: 'canvas' | 'agents' | 'topology' | 'nodes' | 'mcp') => void;
  onOpenBranchModal: () => void;
  activeAgentsCount: number;
  canvasesCount: number;
  nodeCount: number;
}

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenBranchModal,
  activeAgentsCount,
  canvasesCount,
  nodeCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#090d16]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600/20 text-sky-400 border border-sky-500/30">
            <Network className="h-5 w-5" />
          </div>
          <button
            onClick={() => setActiveTab('canvas')}
            className="text-left font-bold text-lg tracking-tight text-white hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            AetherMesh
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            onClick={() => setActiveTab('canvas')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'canvas'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Global Canvases ({canvasesCount})
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'agents'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Outside Agent Space ({activeAgentsCount})
          </button>
          <button
            onClick={() => setActiveTab('topology')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'topology'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Mesh Topology
          </button>
          <button
            onClick={() => setActiveTab('nodes')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'nodes'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Tunnel & Mesh Nodes ({nodeCount})
          </button>
          <button
            onClick={() => setActiveTab('mcp')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeTab === 'mcp'
                ? 'text-sky-400 font-semibold border-b-2 border-sky-400'
                : 'hover:text-slate-200'
            }`}
          >
            Shared Skills & MCP
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('agents')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-400 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Radio className="h-3.5 w-3.5" />
            Agent Ingress Endpoints
          </button>
          <button
            onClick={onOpenBranchModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-lg shadow-sm shadow-purple-600/30 transition-colors whitespace-nowrap shrink-0"
          >
            <GitFork className="h-3.5 w-3.5" />
            Branch Canvas
          </button>
        </div>
      </div>
    </header>
  );
}
