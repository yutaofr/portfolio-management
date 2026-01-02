import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-img-convert', 'pdfjs-dist', 'canvas'],
};

export default nextConfig;
