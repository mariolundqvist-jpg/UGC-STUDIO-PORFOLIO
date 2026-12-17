/** @type {import('next').NextConfig} */
const nextConfig = {
  // Native module: keep it external to the server bundle.
  serverExternalPackages: ['better-sqlite3'],
  // Media is served by our own /api/media/[id] route (with Range support),
  // so Next's image optimizer (which needs sharp) is not required.
  images: { unoptimized: true },
};

export default nextConfig;
