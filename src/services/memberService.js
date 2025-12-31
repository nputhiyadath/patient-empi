const memberRepository = require('../repositories/memberRepository');
const matchingService = require('../services/matchingService');
const configManager = require('../utils/configManager');

class MemberService {
  /**
   * Create a new member
   */
  async createMember(memberData) {
    // Validate member data
    const validation = configManager.validateMemberData(memberData);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Check for potential duplicates
    const allMembers = await memberRepository.findAll();
    const potentialDuplicate = matchingService.findBestMatch(memberData, allMembers);

    if (potentialDuplicate) {
      return {
        created: false,
        message: 'Potential duplicate found',
        potentialDuplicate
      };
    }

    // Create the member
    const member = await memberRepository.create(memberData);
    return {
      created: true,
      member
    };
  }

  /**
   * Force create a member (skip duplicate check)
   */
  async forceCreateMember(memberData) {
    const validation = configManager.validateMemberData(memberData);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    return await memberRepository.create(memberData);
  }

  /**
   * Search for members
   */
  async searchMembers(searchCriteria) {
    // Validate search criteria
    const validation = configManager.validateSearchCriteria(searchCriteria);
    if (!validation.valid) {
      throw new Error(`Invalid search criteria: ${validation.errors.join(', ')}`);
    }

    // Get all members and find matches
    const allMembers = await memberRepository.findAll();
    return matchingService.findMatches(searchCriteria, allMembers);
  }

  /**
   * Get member by ID
   */
  async getMemberById(id) {
    const member = await memberRepository.findById(id);
    if (!member) {
      throw new Error('Member not found');
    }
    return member;
  }

  /**
   * Get all members
   */
  async getAllMembers() {
    return await memberRepository.findAll();
  }

  /**
   * Update member
   */
  async updateMember(id, memberData) {
    const validation = configManager.validateMemberData(memberData);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const updated = await memberRepository.update(id, memberData);
    if (!updated) {
      throw new Error('Member not found');
    }
    return updated;
  }

  /**
   * Delete member
   */
  async deleteMember(id) {
    const deleted = await memberRepository.delete(id);
    if (!deleted) {
      throw new Error('Member not found');
    }
    return true;
  }
}

module.exports = new MemberService();
