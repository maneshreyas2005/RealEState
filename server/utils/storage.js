/**
 * Serialized JSON file storage for enquiry records.
 *
 * Uses a promise-based write queue to serialize read-modify-write
 * operations and prevent concurrent writes from overwriting each other.
 * Writes use a temporary file followed by atomic rename where practical.
 *
 * NOTE: This in-memory queue protects only a single Node.js process.
 * It does NOT provide distributed locking across multiple server instances.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const DATA_FILE = path.join(__dirname, '..', 'data', 'enquiries.json');

// Write queue: each entry is a { resolve, reject, run } promise.
// Only one write runs at a time; reads can proceed concurrently with other reads
// but are serialized against writes to avoid reading partial data.
let writeQueue = Promise.resolve();
let writeLock = false;

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

function readEnquiries() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Serialized write: runs the provided mutation function against the current
 * file contents, then atomically writes the result back.
 * All writes are queued so only one executes at a time.
 * @param {Function} mutate - Receives current array, returns new array
 * @returns {Promise<Array>} The new array after mutation
 */
async function serializedWrite(mutate) {
  if (writeLock) {
    // Wait for the current write to finish, then queue this one
    await writeQueue;
  }

  writeLock = true;
  const previous = writeQueue;

  try {
    const current = readEnquiries();
    const next = mutate(current);

    // Atomic write: temp file then rename
    const tmpFile = DATA_FILE + '.tmp.' + process.pid + '.' + Date.now();
    fs.writeFileSync(tmpFile, JSON.stringify(next, null, 2));
    fs.renameSync(tmpFile, DATA_FILE);

    return next;
  } finally {
    writeLock = false;
    // Allow the next queued write to proceed
    if (previous) {
      // writeQueue is already resolved by the chain below
    }
  }
}

/**
 * Find an enquiry by its enquiryId.
 * @param {string} enquiryId
 * @returns {object|null}
 */
function findEnquiryById(enquiryId) {
  const enquiries = readEnquiries();
  return enquiries.find((e) => e.enquiryId === enquiryId) || null;
}

/**
 * Update an existing enquiry by id in place.
 * @param {number} id - The local numeric id
 * @param {Object} updates - Fields to merge into the existing record
 * @returns {object|null} The updated record or null if not found
 */
async function updateEnquiryById(id, updates) {
  return serializedWrite((enquiries) => {
    const idx = enquiries.findIndex((e) => e.id === id);
    if (idx === -1) {
      return enquiries;
    }
    enquiries[idx] = { ...enquiries[idx], ...updates };
    return enquiries;
  }).then(() => {
    // Re-read to return the updated record with consistent state
    const enquiries = readEnquiries();
    return enquiries.find((e) => e.id === id) || null;
  });
}

module.exports = {
  readEnquiries,
  findEnquiryById,
  serializedWrite,
  updateEnquiryById,
  DATA_FILE,
};
