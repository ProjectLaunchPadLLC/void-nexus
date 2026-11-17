import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AetherMesh — Multi-Node Network & AI Docking Gateway',
  description:
    'Multi-node network orchestrator configured with Cloudflare tunnels, WireGuard meshes, MCP servers, and gateways for AI docking and collaborative group communications.',
  openGraph: {
    title: 'AetherMesh — Multi-Node Network & AI Docking Gateway',
    description:
      'Multi-node network orchestrator configured with Cloudflare tunnels, WireGuard meshes, MCP servers, and gateways for AI docking and collaborative group communications.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AetherMesh — Multi-Node Network & AI Docking Gateway',
    description:
      'Multi-node network orchestrator configured with Cloudflare tunnels, WireGuard meshes, MCP servers, and gateways for AI docking and collaborative group communications.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
