import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/funded-accounts/toptier-trader",
        destination: "/funded-accounts/tx3-funding",
        permanent: true,
      },
      {
        source: "/prop-firms/toptier-trader",
        destination: "/funded-accounts/tx3-funding",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
