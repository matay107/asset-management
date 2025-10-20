const nextTranslate = require("next-translate");

module.exports = nextTranslate({
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    {
                        key: "X-Frame-Options",
                        value: "SAMEORIGIN"
                    },
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff"
                    }
                ]
            }
        ];
    },
    poweredByHeader: false,
    reactStrictMode: true,
    serverRuntimeConfig: {
        SAESORN_API_KEY: process.env.SAESORN_API_KEY || "",
        SAESORN_API_URL: process.env.SAESORN_API_URL || "https://staging.api.saesorn.com/api",

        PROJECT_ROOT: __dirname,
        TEMP_PATH: process.env.TEMP_PATH || 'temp',
        RESOURCE_PREFIX: process.env.ASSET_PATH || 'uploads'
    },
    publicRuntimeConfig: {
        WEBSITE_URL: process.env.WEBSITE_URL || "http://localhost:3000",
        DOMAIN: process.env.DOMAIN || "saesorn.com",

        /* server | cloudinary */
        RESOURCE_PROVIDER: process.env.RESOURCE_PROVIDER || 'server',
        HAS_PUBLISH: process.env.HAS_PUBLISH === "true",

        ASSET_PATH: process.env.ASSET_PATH || 'asset'
    }
});