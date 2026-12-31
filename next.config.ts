import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Each role used to have its own dashboard; keep those links and bookmarks working.
  async redirects() {
    return ['/admin', '/receptionist', '/photographer', '/editor'].map((source) => ({
      source,
      destination: '/dashboard',
      permanent: false,
    }));
  },
};

export default nextConfig;
