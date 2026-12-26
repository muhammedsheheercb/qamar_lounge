import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  serverExternalPackages: ["nodemailer"],
  images: {
    // AVIF first, WebP fallback; responsive sizes come from each <Image sizes>.
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
