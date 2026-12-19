import type { NextConfig } from "next";
import { version } from "./package.json";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_VERSAO_APP: version,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "100mb",
    },
    proxyClientMaxBodySize: "100mb",
  },
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "10.34.6.112",
    "192.168.1.33", // IP da sua máquina na rede
  ],
};

export default nextConfig;
