import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones/other devices on the same wifi load the dev server's CSS/JS
  // when opened via the LAN IP (e.g. http://192.168.101.15:3000) instead of
  // localhost — dev-only, has no effect on a real deployment.
  allowedDevOrigins: ["192.168.101.15"],
  images: {
    // Smaller copies are made ahead of time (scripts/make-image-sizes.mjs) and served as static files.
    // Resizing them in the Worker exceeded the free plan CPU limit.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Must match WIDTHS in the script; 1920 falls through to the original photo.
    deviceSizes: [480, 828, 1080, 1920],
    imageSizes: [160],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bgfgmltkwsrrlerdjqfm.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
