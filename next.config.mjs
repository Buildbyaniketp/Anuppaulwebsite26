/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'anuppaulmfiap.com',
        pathname: '/**',
      },
    ],
  },
}

export default nextConfig
