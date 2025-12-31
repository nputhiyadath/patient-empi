const levenshtein = require('fast-levenshtein');
const configManager = require('../utils/configManager');

class MatchingService {
  constructor() {
    this.schema = configManager.getSchema();
  }

  /**
   * Normalize strings for comparison (lowercase, trim, remove extra spaces)
   */
  normalizeString(str) {
    if (!str) return '';
    return str.toString().toLowerCase().trim().replace(/\s+/g, ' ');
  }

  /**
   * Calculate similarity score between two strings (0 to 1)
   */
  calculateStringSimilarity(str1, str2) {
    if (!str1 || !str2) return 0;
    
    const normalized1 = this.normalizeString(str1);
    const normalized2 = this.normalizeString(str2);

    if (normalized1 === normalized2) return 1.0;

    const distance = levenshtein.get(normalized1, normalized2);
    const maxLength = Math.max(normalized1.length, normalized2.length);
    
    if (maxLength === 0) return 0;
    
    return 1 - (distance / maxLength);
  }

  /**
   * Calculate date similarity (0 to 1)
   */
  calculateDateSimilarity(date1, date2) {
    if (!date1 || !date2) return 0;
    
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    
    if (d1.toISOString() === d2.toISOString()) return 1.0;
    
    // Check if year and month match
    if (d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()) {
      return 0.8;
    }
    
    // Check if year matches
    if (d1.getFullYear() === d2.getFullYear()) {
      return 0.5;
    }
    
    return 0;
  }

  /**
   * Calculate field-level similarity score
   */
  calculateFieldSimilarity(field, value1, value2) {
    if (value1 === undefined || value2 === undefined) return 0;
    
    // Exact match fields (like SSN)
    if (field.exactMatch) {
      return value1 === value2 ? 1.0 : 0;
    }

    // Date comparison
    if (field.type === 'date') {
      return this.calculateDateSimilarity(value1, value2);
    }

    // String comparison
    if (field.type === 'string') {
      return this.calculateStringSimilarity(value1, value2);
    }

    // Default: exact match
    return value1 === value2 ? 1.0 : 0;
  }

  /**
   * Calculate overall match score between search criteria and a member
   */
  calculateMatchScore(searchCriteria, member) {
    const searchableFields = configManager.getSearchableFields();
    let totalWeight = 0;
    let weightedScore = 0;

    searchableFields.forEach(field => {
      const searchValue = searchCriteria[field.name];
      const memberValue = member[field.name];

      // Only consider fields that are present in search criteria
      if (searchValue !== undefined && searchValue !== null && searchValue !== '') {
        const fieldSimilarity = this.calculateFieldSimilarity(field, searchValue, memberValue);
        const weight = field.weight || 0.1;
        
        weightedScore += fieldSimilarity * weight;
        totalWeight += weight;
      }
    });

    // Normalize score to 0-1 range
    if (totalWeight === 0) return 0;
    return weightedScore / totalWeight;
  }

  /**
   * Find matching members based on search criteria
   */
  findMatches(searchCriteria, allMembers) {
    const threshold = configManager.getMatchingThreshold();
    const topCount = configManager.getTopMatchesCount();

    // Calculate match scores for all members
    const scoredMembers = allMembers.map(member => ({
      member,
      score: this.calculateMatchScore(searchCriteria, member)
    }));

    // Sort by score descending
    scoredMembers.sort((a, b) => b.score - a.score);

    // Find exact matches (above threshold)
    const exactMatches = scoredMembers.filter(sm => sm.score >= threshold);

    if (exactMatches.length > 0) {
      return {
        exactMatch: true,
        matches: exactMatches.map(sm => ({
          ...sm.member,
          matchScore: sm.score
        }))
      };
    }

    // Return top N closest matches
    const topMatches = scoredMembers.slice(0, topCount);
    
    return {
      exactMatch: false,
      matches: topMatches
        .filter(sm => sm.score > 0)
        .map(sm => ({
          ...sm.member,
          matchScore: sm.score
        }))
    };
  }

  /**
   * Find the best match for a member (used for duplicate detection)
   */
  findBestMatch(memberData, allMembers) {
    if (allMembers.length === 0) {
      return null;
    }

    const scoredMembers = allMembers.map(member => ({
      member,
      score: this.calculateMatchScore(memberData, member)
    }));

    scoredMembers.sort((a, b) => b.score - a.score);

    const best = scoredMembers[0];
    const threshold = configManager.getMatchingThreshold();

    if (best.score >= threshold) {
      return {
        ...best.member,
        matchScore: best.score
      };
    }

    return null;
  }
}

module.exports = new MatchingService();
