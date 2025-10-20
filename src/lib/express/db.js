const {PrismaClient} = require('@prisma/client');

function genConnection() {
    return new PrismaClient({datasources: {db: {url: process.env.DB_URL,},},});
}

module.exports = genConnection;