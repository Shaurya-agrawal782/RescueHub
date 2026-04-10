const isDevelopment = process.env.NODE_ENV === 'development';

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG',
};

const colors = {
  ERROR: '\x1b[31m', // Red
  WARN: '\x1b[33m',  // Yellow
  INFO: '\x1b[36m',  // Cyan
  DEBUG: '\x1b[35m', // Magenta
  RESET: '\x1b[0m',
};

const log = (level, message, data = null) => {
  const timestamp = new Date().toISOString();
  const color = colors[level] || '';
  const reset = colors.RESET;

  console.log(
    `${color}[${timestamp}] ${level}:${reset} ${message}`,
    data ? (typeof data === 'object' ? JSON.stringify(data, null, 2) : data) : ''
  );
};

const logger = {
  error: (message, data) => log(LOG_LEVELS.ERROR, message, data),
  warn: (message, data) => log(LOG_LEVELS.WARN, message, data),
  info: (message, data) => log(LOG_LEVELS.INFO, message, data),
  debug: (message, data) => {
    if (isDevelopment) {
      log(LOG_LEVELS.DEBUG, message, data);
    }
  },
};

module.exports = logger;
