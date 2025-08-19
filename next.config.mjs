/** @type {import('next').NextConfig} */
const nextConfig = {
  // Basic production configuration
  compress: true,
  
  // Handle environment variables
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },

  // Development settings
  ...(process.env.NODE_ENV === 'development' && {
    // Enable more detailed logging in development
    logging: {
      fetches: {
        fullUrl: true,
      },
    },
  }),

  // Handle CORS and local development
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/api/:path*',
          destination: 'http://127.0.0.1:8000/:path*',
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
