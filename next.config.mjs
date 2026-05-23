import { fileURLToPath } from "node:url"

const appRoot = fileURLToPath(new URL(".", import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.mzstatic.com",
      },
    ],
  },
  turbopack: {
    root: appRoot,
  },
}

export default nextConfig
