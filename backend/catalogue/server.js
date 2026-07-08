/**
 * Catalogue Service - Entry Point
 * Bootstraps the Express application, connects to MongoDB, and exposes
 * the catalogue REST API on the configured port.
 */
'use strict';

require('dotenv').config();

const app = require('./app');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const { logger } = require('./config/logger');

const PORT = parseInt(process.env.PORT, 10) || 8080;
const NODE_ENV = process.env.NODE_ENV || 'development';

let server;

/**
 * Start the HTTP server and connect to dependencies.
 */
async function start() {
    try {
        await connectDatabase();
        server = app.listen(PORT, () => {
            logger.info(`Catalogue service running on port ${PORT} (${NODE_ENV})`);
        });
    } catch (err) {
        logger.error(`Failed to start catalogue service: ${err.message}`);
        process.exit(1);
    }
}

/**
 * Gracefully shut down the HTTP server and database connection.
 */
async function shutdown(signal) {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    try {
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
        await disconnectDatabase();
        logger.info('Catalogue service shut down successfully.');
        process.exit(0);
    } catch (err) {
        logger.error(`Error during shutdown: ${err.message}`);
        process.exit(1);
    }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
});

process.on('uncaughtException', (err) => {
    logger.error(`Uncaught Exception: ${err.message}`);
    shutdown('uncaughtException');
});

start();

module.exports = { app, start, shutdown };
