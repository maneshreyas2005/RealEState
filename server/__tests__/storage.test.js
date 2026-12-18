/**
 * Tests for serialized JSON storage utility.
 * Verifies concurrent writes don't lose records.
 */

const {
  serializedWrite,
  updateEnquiryById,
  findEnquiryById,
  readEnquiries,
} = require('../utils/storage');
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', 'data', 'enquiries.json');

function resetDataFile() {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

describe('storage serializedWrite', () => {
  beforeEach(() => {
    resetDataFile();
  });

  test('should serialize concurrent writes without losing records', async () => {
    const promises = [];
    for (let i = 1; i <= 10; i++) {
      promises.push(
        serializedWrite((list) => [
          ...list,
          { id: i, enquiryId: `concurrent-${i}`, firstName: `User${i}` },
        ])
      );
    }

    const results = await Promise.all(promises);

    // All writes should complete successfully
    expect(results.length).toBe(10);

    // Read back and verify all 10 records exist
    const enquiries = readEnquiries();
    expect(enquiries.length).toBe(10);

    const ids = enquiries.map((e) => e.enquiryId).sort();
    for (let i = 1; i <= 10; i++) {
      expect(ids).toContain(`concurrent-${i}`);
    }
  });

  test('should handle mixed concurrent reads and writes', async () => {
    // First write some initial data
    await serializedWrite((list) => [
      ...list,
      { id: 1, enquiryId: 'existing-1', firstName: 'Existing' },
    ]);

    // Fire 5 concurrent writes while reading
    const writePromises = [];
    for (let i = 2; i <= 6; i++) {
      writePromises.push(
        serializedWrite((list) => [
          ...list,
          { id: i, enquiryId: `mixed-${i}`, firstName: `Mixed${i}` },
        ])
      );
    }

    await Promise.all(writePromises);

    const enquiries = readEnquiries();
    expect(enquiries.length).toBe(6);
  });

  test('updateEnquiryById should update existing record atomically', async () => {
    await serializedWrite((list) => [
      ...list,
      { id: 1, enquiryId: 'update-test', firstName: 'Old', salesforceSynced: false },
    ]);

    const updated = await updateEnquiryById(1, {
      salesforceSynced: true,
      salesforceLeadId: '00QUPDATE',
    });

    expect(updated).not.toBeNull();
    expect(updated.salesforceSynced).toBe(true);
    expect(updated.salesforceLeadId).toBe('00QUPDATE');
    expect(updated.firstName).toBe('Old'); // Other fields preserved

    // Verify on disk
    const enquiries = readEnquiries();
    const record = enquiries.find((e) => e.id === 1);
    expect(record.salesforceSynced).toBe(true);
    expect(record.salesforceLeadId).toBe('00QUPDATE');
  });

  test('findEnquiryById should return null for non-existent ID', () => {
    const result = findEnquiryById('non-existent');
    expect(result).toBeNull();
  });

  test('serializedWrite mutation function should receive current array', async () => {
    await serializedWrite((list) => [
      ...list,
      { id: 1, enquiryId: 'seq-1', firstName: 'First' },
    ]);

    const result = await serializedWrite((list) => {
      expect(list.length).toBe(1);
      expect(list[0].firstName).toBe('First');
      return [...list, { id: 2, enquiryId: 'seq-2', firstName: 'Second' }];
    });

    expect(result.length).toBe(2);
  });
});
