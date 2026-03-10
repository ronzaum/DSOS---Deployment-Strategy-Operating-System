/**
 * Thin logging wrapper for DS-OS API.
 *
 * In development: all levels print to console.
 * In production:  only warn and error print (info is silent).
 *
 * No external dependencies — just console with an env gate.
 */

const isProduction = process.env.NODE_ENV === 'production';

const logger = {
  /** Informational messages — silent in production. */
  info:  (...args) => { if (!isProduction) console.log(...args); },

  /** Warnings — always printed. */
  warn:  (...args) => { console.warn(...args); },

  /** Errors — always printed. */
  error: (...args) => { console.error(...args); },
};

module.exports = logger;
