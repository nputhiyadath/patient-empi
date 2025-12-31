const request = require('supertest');
const app = require('../../src/server');
const { connectDB, disconnectDB } = require('../../src/config/database');
const memberRepository = require('../../src/repositories/memberRepository');

describe('Member API Integration Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/patient-empi-test';
    await connectDB();
  });

  afterAll(async () => {
    // Disconnect from database
    await disconnectDB();
  });

  beforeEach(async () => {
    // Clear repository before each test
    await memberRepository.clear();
  });

  describe('POST /api/members', () => {
    test('should create a new member successfully', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male',
        phoneNumber: '555-1234',
        email: 'john.doe@example.com'
      };

      const response = await request(app)
        .post('/api/members')
        .send(memberData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.firstName).toBe('John');
      expect(response.body.data.lastName).toBe('Doe');
    });

    test('should reject member with missing required fields', async () => {
      const memberData = {
        firstName: 'John'
      };

      const response = await request(app)
        .post('/api/members')
        .send(memberData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should detect potential duplicate', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      // Create first member
      await request(app)
        .post('/api/members')
        .send(memberData)
        .expect(201);

      // Try to create duplicate
      const response = await request(app)
        .post('/api/members')
        .send(memberData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('duplicate');
      expect(response.body.potentialDuplicate).toBeDefined();
    });
  });

  describe('POST /api/members/force', () => {
    test('should force create member even with duplicate', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      // Create first member
      await request(app)
        .post('/api/members')
        .send(memberData)
        .expect(201);

      // Force create duplicate
      const response = await request(app)
        .post('/api/members/force')
        .send(memberData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
    });
  });

  describe('GET /api/members/search', () => {
    beforeEach(async () => {
      // Create test members
      const members = [
        {
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-05-15',
          gender: 'male'
        },
        {
          firstName: 'Jane',
          lastName: 'Doe',
          dateOfBirth: '1990-05-15',
          gender: 'female'
        },
        {
          firstName: 'John',
          lastName: 'Smith',
          dateOfBirth: '1985-03-20',
          gender: 'male'
        }
      ];

      for (const member of members) {
        await request(app)
          .post('/api/members/force')
          .send(member);
      }
    });

    test('should find exact match', async () => {
      const response = await request(app)
        .get('/api/members/search')
        .query({
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-05-15'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.exactMatch).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0].matchScore).toBeGreaterThan(0.75);
    });

    test('should return closest matches when no exact match', async () => {
      const response = await request(app)
        .get('/api/members/search')
        .query({
          firstName: 'Jonathan',
          lastName: 'Doe',
          dateOfBirth: '1990-05-16'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.exactMatch).toBe(false);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
      expect(response.body.data[0]).toHaveProperty('matchScore');
    });

    test('should reject search without minimum fields', async () => {
      const response = await request(app)
        .get('/api/members/search')
        .query({
          firstName: 'John'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should search with minimum required fields', async () => {
      const response = await request(app)
        .get('/api/members/search')
        .query({
          lastName: 'Doe',
          dateOfBirth: '1990-05-15'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/members/:id', () => {
    test('should get member by ID', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      const createResponse = await request(app)
        .post('/api/members')
        .send(memberData);

      const memberId = createResponse.body.data.id;

      const response = await request(app)
        .get(`/api/members/${memberId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(memberId);
    });

    test('should return 404 for non-existent member', async () => {
      const response = await request(app)
        .get('/api/members/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/members', () => {
    test('should get all members', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      await request(app)
        .post('/api/members')
        .send(memberData);

      const response = await request(app)
        .get('/api/members')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBeGreaterThan(0);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  describe('PUT /api/members/:id', () => {
    test('should update member', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      const createResponse = await request(app)
        .post('/api/members')
        .send(memberData);

      const memberId = createResponse.body.data.id;

      const updateData = {
        firstName: 'Jonathan',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        phoneNumber: '555-9999'
      };

      const response = await request(app)
        .put(`/api/members/${memberId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Jonathan');
      expect(response.body.data.phoneNumber).toBe('555-9999');
    });
  });

  describe('DELETE /api/members/:id', () => {
    test('should delete member', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male'
      };

      const createResponse = await request(app)
        .post('/api/members')
        .send(memberData);

      const memberId = createResponse.body.data.id;

      const response = await request(app)
        .delete(`/api/members/${memberId}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify deletion
      await request(app)
        .get(`/api/members/${memberId}`)
        .expect(404);
    });
  });
});
