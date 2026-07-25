/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Disable Vercel Toolbar (optional, but CSS also does this)
  devIndicators: {
    autoPrerender: false,
  },
};

export default nextConfig;