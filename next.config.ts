import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The share card reads meme and photo files from disk, so ship them with that route.
  outputFileTracingIncludes: { "/api/card": ["./public/memes/**", "./public/photos/**"] },
};

export default nextConfig;
