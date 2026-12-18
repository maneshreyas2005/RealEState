/**
 * Sanitization utilities for logging.
 * Strips sensitive fields from objects before logging to prevent
 * accidental exposure of credentials, tokens, or customer PII.
 */

const SENSITIVE_KEYS = new Set([
  'client_secret',
  'client_id',
  'access_token',
  'refresh_token',
  'password',
  'token',
  'firstName',
  'lastName',
  'email',
  'phone',
  'message',
]);

function sanitizeValue(key, value) {
  if (SENSITIVE_KEYS.has(key.toLowerCase())) {
    return '[REDACTED]';
  }
  if (value !== null && typeof value === 'object') {
    return sanitizeObject(value);
  }
  return value;
}

function sanitizeObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map((item) => (typeof item === 'object' ? sanitizeObject(item) : item));
  }
  const sanitized = {};
  for (const [key, val] of Object.entries(obj)) {
    sanitized[key] = sanitizeValue(key, val);
  }
  return sanitized;
}

function sanitizeError(err) {
  return {
    message: err.message || 'Unknown error',
    status: err.status || err.statusCode || null,
    name: err.name || 'Error',
  };
}

module.exports = { sanitizeObject, sanitizeError };
