const matchingService = require('../../src/services/matchingService');

describe('MatchingService', () => {
  describe('normalizeString', () => {
    test('should normalize strings correctly', () => {
      expect(matchingService.normalizeString('  John  Doe  ')).toBe('john doe');
      expect(matchingService.normalizeString('SMITH')).toBe('smith');
      expect(matchingService.normalizeString('')).toBe('');
    });
  });

  describe('calculateStringSimilarity', () => {
    test('should return 1.0 for identical strings', () => {
      expect(matchingService.calculateStringSimilarity('John', 'John')).toBe(1.0);
      expect(matchingService.calculateStringSimilarity('john', 'JOHN')).toBe(1.0);
    });

    test('should return high similarity for similar strings', () => {
      const similarity = matchingService.calculateStringSimilarity('John', 'Jon');
      expect(similarity).toBeGreaterThan(0.7);
      expect(similarity).toBeLessThan(1.0);
    });

    test('should return low similarity for different strings', () => {
      const similarity = matchingService.calculateStringSimilarity('John', 'Michael');
      expect(similarity).toBeLessThan(0.5);
    });

    test('should handle empty strings', () => {
      expect(matchingService.calculateStringSimilarity('', '')).toBe(0);
      expect(matchingService.calculateStringSimilarity('John', '')).toBe(0);
    });
  });

  describe('calculateDateSimilarity', () => {
    test('should return 1.0 for identical dates', () => {
      expect(matchingService.calculateDateSimilarity('1990-05-15', '1990-05-15')).toBe(1.0);
    });

    test('should return 0.8 for same year and month', () => {
      expect(matchingService.calculateDateSimilarity('1990-05-15', '1990-05-20')).toBe(0.8);
    });

    test('should return 0.5 for same year', () => {
      expect(matchingService.calculateDateSimilarity('1990-05-15', '1990-12-20')).toBe(0.5);
    });

    test('should return 0 for different years', () => {
      expect(matchingService.calculateDateSimilarity('1990-05-15', '1991-05-15')).toBe(0);
    });
  });

  describe('calculateMatchScore', () => {
    const member = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-05-15',
      gender: 'male'
    };

    test('should return high score for exact match', () => {
      const searchCriteria = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15'
      };

      const score = matchingService.calculateMatchScore(searchCriteria, member);
      expect(score).toBeGreaterThan(0.95);
    });

    test('should return moderate score for partial match', () => {
      const searchCriteria = {
        firstName: 'Jon',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15'
      };

      const score = matchingService.calculateMatchScore(searchCriteria, member);
      expect(score).toBeGreaterThan(0.7);
      expect(score).toBeLessThan(0.95);
    });

    test('should return low score for poor match', () => {
      const searchCriteria = {
        firstName: 'Michael',
        lastName: 'Smith',
        dateOfBirth: '1985-01-01'
      };

      const score = matchingService.calculateMatchScore(searchCriteria, member);
      expect(score).toBeLessThan(0.5);
    });
  });

  describe('findMatches', () => {
    const members = [
      {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      },
      {
        id: '2',
        firstName: 'Jane',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'female'
      },
      {
        id: '3',
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: '1985-03-20',
        gender: 'male'
      }
    ];

    test('should find exact match', () => {
      const searchCriteria = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15'
      };

      const result = matchingService.findMatches(searchCriteria, members);
      expect(result.exactMatch).toBe(true);
      expect(result.matches.length).toBeGreaterThan(0);
      expect(result.matches[0].id).toBe('1');
    });

    test('should return top 5 closest matches when no exact match', () => {
      const searchCriteria = {
        firstName: 'Jonathan',
        lastName: 'Doe',
        dateOfBirth: '1990-05-16'
      };

      const result = matchingService.findMatches(searchCriteria, members);
      expect(result.exactMatch).toBe(false);
      expect(result.matches.length).toBeLessThanOrEqual(5);
      expect(result.matches.length).toBeGreaterThan(0);
    });

    test('should return empty array when no members', () => {
      const searchCriteria = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15'
      };

      const result = matchingService.findMatches(searchCriteria, []);
      expect(result.matches.length).toBe(0);
    });
  });
});
