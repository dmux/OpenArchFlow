import { createRequire } from 'module';
import withPWAInit, { runtimeCaching } from '@ducanh2912/next-pwa';

const require = createRequire(import.meta.url);
const pkg = require('./package.json');

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    // next-pwa injects a webpack config; PWA is disabled in dev, so Turbopack needs no extra config
    turbopack: {},
    env: {
        NEXT_PUBLIC_APP_VERSION: pkg.version,
    },
    images: {
        remotePatterns: [
            { protocol: "https", hostname: "lh3.googleusercontent.com" },
            { protocol: "https", hostname: "*.googleusercontent.com" },
        ],
    },
};

const withPWA = withPWAInit({
    dest: 'public',
    cacheOnFrontEndNav: true,
    aggressiveFrontEndNavCaching: true,
    reloadOnOnline: true,
    disable: process.env.NODE_ENV === 'development',
    workboxOptions: {
        runtimeCaching: runtimeCaching.map((rule) => rule.options?.cacheName === 'cross-origin'
            ? {
                ...rule,
                // Keep Ollama discovery in the document so it can trigger local network permission.
                urlPattern: ({ sameOrigin, request, url }) => !sameOrigin &&
                    !(request.cache === 'no-store' && url.pathname.endsWith('/api/tags')),
            }
            : rule),
    },
});

export default withPWA(nextConfig);
