/**
 * Safe logging wrapper that sanitizes sensitive data before output.
 * Never logs credentials, tokens, access tokens, or customer PII.
 */

const { sanitizeObject, sanitizeError } = require('./sanitize');

function info(message, meta) {
  const safeMeta = meta ? sanitizeObject(meta) : undefined;
  const timestamp = new Date().toISOString();
  if (safeMeta) {
    console.log(`[${timestamp}] INFO: ${message}`, JSON.stringify(safeMeta));
  } else {
    console.log(`[${timestamp}] INFO: ${message}`);
  }
}

function error(message, err) {
  const timestamp = new Date().toISOString();
  const safeErr = err ? sanitizeError(err) : undefined;
  if (safeErr) {
    console.error(`[${timestamp}] ERROR: ${message}`, JSON.stringify(safeErr));
  } else {
    console.error(`[${timestamp}] ERROR: ${message}`);
  }
}

function warn(message, meta) {
  const safeMeta = meta ? sanitizeObject(meta) : undefined;
  const timestamp = new Date().toISOString();
  if (safeMeta) {
    console.warn(`[${timestamp}] WARN: ${message}`, JSON.stringify(safeMeta));
  } else {
    console.warn(`[${timestamp}] WARN: ${message}`);
  }
}

module.exports = { info, error, warn };
