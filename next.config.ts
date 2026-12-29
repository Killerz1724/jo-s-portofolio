import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
        pathname: "/h8gwh0hf8/**",
      },
      {
        protocol: "https",
        hostname: "evqrdlwphgtlcoafoaas.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/linkedin",
        destination: "https://www.linkedin.com/in/tejo-rifqi-hananto-56760620a",
        permanent: false,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;
