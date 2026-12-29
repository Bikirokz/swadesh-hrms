import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@hrms/shared'],
  ...(process.env.NEXT_OUTPUT_STANDALONE === 'true' ? { output: 'standalone' as const } : {}),
};

export default nextConfig;
