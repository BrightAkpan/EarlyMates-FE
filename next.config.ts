import type { NextConfig } from 'next';
import { backendUrl } from './lib/backendUrl';

const config: NextConfig = {
  // The browser only talks to this site. Everything under /api goes on to the C# backend.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backendUrl}/api/:path*` }];
  },

  // These two stop Next.js from adding an AGENTS.md file to the project by itself.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
