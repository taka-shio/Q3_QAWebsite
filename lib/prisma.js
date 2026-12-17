require('dotenv').config({ quiet: true });

var { PrismaClient } = require('../generated/prisma');

module.exports = new PrismaClient();
