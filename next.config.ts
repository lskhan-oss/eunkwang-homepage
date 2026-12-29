import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      const existingIgnored = config.watchOptions?.ignored;
      const ignoreList: string[] = [
        "**/이미지/**",
        "**/public/uploads/**",
        "**/.git/**",
      ];
      if (Array.isArray(existingIgnored)) {
        config.watchOptions = {
          ...config.watchOptions,
          ignored: [...existingIgnored, ...ignoreList],
        };
      } else if (typeof existingIgnored === "string") {
        config.watchOptions = {
          ...config.watchOptions,
          ignored: [existingIgnored, ...ignoreList],
        };
      } else {
        config.watchOptions = {
          ...config.watchOptions,
          ignored: ignoreList,
        };
      }
    }
    return config;
  },
};

export default nextConfig;
