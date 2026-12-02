/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@growthos/ui', 'three'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
