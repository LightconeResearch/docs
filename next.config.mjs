import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Lightcone Lab's pages were replaced by the Lightcone studio's.
  redirects() {
    return [{ source: '/lightcone-lab/:path*', destination: '/studio', permanent: false }];
  },
};

export default withMDX(config);
