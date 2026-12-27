import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [{ source: '/courses', destination: '/learn', permanent: false }];
  },
};

export default nextConfig;
