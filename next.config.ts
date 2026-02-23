import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // This tells Next.js: "It is safe to compress and optimize images 
  // coming from our specific Supabase storage bucket."
  // ==========================================================================
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "urjjdhyeizbljpkbjrbp.supabase.co", 
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;