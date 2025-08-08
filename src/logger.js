const { createLogger, format, transports } = require('winston');

/**
 * Configure and export a Winston logger instance.
 * The logger outputs JSON-formatted logs with timestamps and stack traces.
 */
module.exports = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
  ),
  transports: [new transports.Console()]
});