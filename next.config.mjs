import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

/** @type {import('next').NextConfig} */
const nextConfig = { images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] }, experimental: { serverActions: { bodySizeLimit: '2mb' } } };
initOpenNextCloudflareForDev();
export default nextConfig;
