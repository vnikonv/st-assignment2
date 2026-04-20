module.exports = {
    apps: [
        {
            name: "app-prod",
            script: "server.js",
            env: { PORT: 3000 },
        },
        {
            name: "app-test",
            script: "server.js",
            env: { PORT: 4000 },
        },
    ],
};