/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        // Legacy image source — kept during the WordPress migration.
        protocol: 'https',
        hostname: 'anuppaulmfiap.com',
        pathname: '/**',
      },
      {
        // Local WordPress dev site (Local by WP Engine, e.g. anup-portfolio.local).
        protocol: 'http',
        hostname: '*.local',
        pathname: '/wp-content/uploads/**',
      },
      {
        // Production headless WordPress CMS (hosted on CWP).
        protocol: 'https',
        hostname: 'cms.studiochitrarupa.net',
        pathname: '/wp-content/uploads/**',
      },
    ],
  },
}

export default nextConfig
