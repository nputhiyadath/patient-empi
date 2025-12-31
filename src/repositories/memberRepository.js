const Member = require('../models/Member');

class MemberRepository {
  /**
   * Create a new member
   */
  async create(memberData) {
    const member = new Member(memberData);
    await member.save();
    return member.toJSON();
  }

  /**
   * Find member by ID
   */
  async findById(id) {
    const member = await Member.findById(id);
    return member ? member.toJSON() : null;
  }

  /**
   * Find all members
   */
  async findAll() {
    const members = await Member.find({}).lean();
    return members.map(member => ({
      ...member,
      id: member._id.toString(),
      _id: undefined,
      __v: undefined
    }));
  }

  /**
   * Update member by ID
   */
  async update(id, memberData) {
    const member = await Member.findByIdAndUpdate(
      id,
      { $set: memberData },
      { new: true, runValidators: true }
    );
    return member ? member.toJSON() : null;
  }

  /**
   * Delete member by ID
   */
  async delete(id) {
    const result = await Member.findByIdAndDelete(id);
    return !!result;
  }

  /**
   * Clear all members (for testing)
   */
  async clear() {
    await Member.deleteMany({});
  }

  /**
   * Get count of members
   */
  async size() {
    return await Member.countDocuments();
  }

  /**
   * Search members with filters (for advanced queries)
   */
  async search(filters) {
    const members = await Member.find(filters).lean();
    return members.map(member => ({
      ...member,
      id: member._id.toString(),
      _id: undefined,
      __v: undefined
    }));
  }
}

module.exports = new MemberRepository();
