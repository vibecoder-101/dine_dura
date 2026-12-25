import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: false,
  partialPrefetching: false,
  // Single pieces are no longer sold, so old links open the packs.
  redirects: async () => [
    { source: '/products', destination: '/packs', permanent: false },
    { source: '/products/:slug', destination: '/packs', permanent: false },
    { source: '/pack/dd-solo-pack', destination: '/packs', permanent: false },
  ],
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "globals.css",
      },
    },
  },
};

export default nextConfig;
