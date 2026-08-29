/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }, // generated media lives on your S3/R2 domain
    ],
  },
};

module.exports = nextConfig;
