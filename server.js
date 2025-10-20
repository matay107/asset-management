const path = require('path');
const express = require("express");
const next = require("next");
const hostname = 'localhost'
const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV !== "production";
const app = next({dev, hostname, port});
const handle = app.getRequestHandler();
const dotenv = require('dotenv');

dotenv.config();

const showBackstage = require("./src/lib/express/backstage");


app.prepare().then(() => {
    const server = express();

    //Security
    server.disable('x-powered-by');

    // The following line makes express serve static files
    server.use("/uploads", express.static(path.join(__dirname, "/uploads")));
    server.get("/backstage*", async (req, res) => await showBackstage(handle, req, res))
    server.all("*", (req, res) => handle(req, res));

    server.listen(port, (err) => {
        if (err) throw err;
        console.error(`> Ready on http://localhost:${port}`);
    });
});