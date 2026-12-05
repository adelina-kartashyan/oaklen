import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a static copy (used for the live preview page);
// the normal build is for Vercel.
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export", images: { unoptimized: true } } : {}),
};

export default nextConfig;
