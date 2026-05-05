/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/timeline", destination: "/calendar", permanent: false }];
  },
};

export default nextConfig;
