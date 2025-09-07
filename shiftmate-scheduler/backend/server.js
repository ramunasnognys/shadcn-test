const express = require('express');
const winston = require('winston');

// Configure Logger
const logger = winston.createLogger({
  level: 'info', // Default log level
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }), // Log stack traces
    winston.format.splat(),
    winston.format.json() // Log in JSON format
  ),
  transports: [
    // Output logs to the console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(), // Add colors
        winston.format.simple() // Simple format: `${level}: ${message} ${timestamp}`
        // For more structured console logs, you might remove colorize/simple and just use the default JSON format
      )
    })
    // Future: Add transports for files, databases, etc.
    // new winston.transports.File({ filename: 'error.log', level: 'error' }),
    // new winston.transports.File({ filename: 'combined.log' })
  ],
});

// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}


const app = express();
const port = process.env.PORT || 3001; // Use 3001 to avoid conflict with frontend default 3000

// Sample log statement at startup
logger.info('ShiftMate Backend starting...');

// Middleware to enforce HTTPS in production (checks X-Forwarded-Proto)
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    // Allow health checks or specific paths if needed
    // if (req.path === '/health') return next();

    if (req.headers['x-forwarded-proto'] !== 'https') {
      logger.warn(`Insecure request rejected/redirected: ${req.method} ${req.originalUrl}`);
      // Option 1: Redirect to HTTPS
      // return res.redirect(`https://${req.hostname}${req.originalUrl}`);
      // Option 2: Reject with 403 Forbidden
      return res.status(403).send('HTTPS Required');
    }
    next();
  });
}

// Request Logging Middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// Basic route
app.get('/', (req, res) => {
  res.send('Hello from ShiftMate Backend!');
});

app.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
});

// Export logger for use in other modules
module.exports = { logger };
