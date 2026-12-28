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
      {
        source: "/crypto/uae-guide",
        destination: "/crypto",
        permanent: false,
      },
      {
        source: "/crypto/fee-calculator",
        destination: "/crypto",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
