const configManager = require('../../src/utils/configManager');

describe('ConfigManager', () => {
  beforeAll(() => {
    configManager.loadSchema();
  });

  describe('loadSchema', () => {
    test('should load schema successfully', () => {
      const schema = configManager.getSchema();
      expect(schema).toBeDefined();
      expect(schema.fields).toBeInstanceOf(Array);
      expect(schema.searchCriteria).toBeDefined();
    });
  });

  describe('getRequiredFields', () => {
    test('should return required fields', () => {
      const required = configManager.getRequiredFields();
      expect(required).toBeInstanceOf(Array);
      expect(required).toContain('firstName');
      expect(required).toContain('lastName');
      expect(required).toContain('dateOfBirth');
    });
  });

  describe('getSearchableFields', () => {
    test('should return searchable fields', () => {
      const searchable = configManager.getSearchableFields();
      expect(searchable).toBeInstanceOf(Array);
      expect(searchable.length).toBeGreaterThan(0);
      expect(searchable[0]).toHaveProperty('name');
      expect(searchable[0]).toHaveProperty('weight');
    });
  });

  describe('validateMemberData', () => {
    test('should validate correct member data', () => {
      const data = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      const result = configManager.validateMemberData(data);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should reject missing required fields', () => {
      const data = {
        firstName: 'John'
      };

      const result = configManager.validateMemberData(data);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should reject invalid date format', () => {
      const data = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '05/15/1990'
      };

      const result = configManager.validateMemberData(data);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('date'))).toBe(true);
    });

    test('should reject invalid enum values', () => {
      const data = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'invalid'
      };

      const result = configManager.validateMemberData(data);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('gender'))).toBe(true);
    });
  });

  describe('validateSearchCriteria', () => {
    test('should validate correct search criteria', () => {
      const criteria = {
        lastName: 'Doe',
        dateOfBirth: '1990-05-15'
      };

      const result = configManager.validateSearchCriteria(criteria);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should reject missing minimum fields', () => {
      const criteria = {
        firstName: 'John'
      };

      const result = configManager.validateSearchCriteria(criteria);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});
