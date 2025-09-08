/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    experimental: { appDir: false },
    async rewrites() {
        return [
            // /api/* in the browser → http://localhost:5000/api/*
            { source: "/api/:path*", destination: "http://localhost:5000/api/:path*" },
        ];
    },
};
module.exports = nextConfig;
