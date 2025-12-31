#!/usr/bin/env node

/**
 * Interactive demo script for EMPI system
 * Usage: node examples/demo.js
 */

const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Helper function to make requests
async function apiRequest(method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      data
    };
    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response) {
      return error.response.data;
    }
    throw error;
  }
}

async function runDemo() {
  console.log('🏥 Patient EMPI System Demo\n');
  console.log('=' .repeat(60));

  // Use Case 1: Create a new member
  console.log('\n📝 USE CASE 1: Create a new member');
  console.log('-'.repeat(60));
  
  const newMember = {
    firstName: 'Alice',
    lastName: 'Williams',
    dateOfBirth: '1995-03-25',
    gender: 'female',
    phoneNumber: '555-0200',
    email: 'alice.williams@example.com',
    address: {
      street: '999 Test Ave',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60610'
    }
  };

  console.log('Creating member:', JSON.stringify(newMember, null, 2));
  const createResult = await apiRequest('POST', '/api/members', newMember);
  console.log('Result:', JSON.stringify(createResult, null, 2));

  // Use Case 2: Search with exact match
  console.log('\n\n🔍 USE CASE 2: Search with exact match');
  console.log('-'.repeat(60));
  
  const exactSearchCriteria = {
    firstName: 'Alice',
    lastName: 'Williams',
    dateOfBirth: '1995-03-25'
  };

  console.log('Searching for:', JSON.stringify(exactSearchCriteria, null, 2));
  const exactSearchResult = await apiRequest('GET', 
    `/api/members/search?${new URLSearchParams(exactSearchCriteria)}`);
  console.log('Result:', JSON.stringify(exactSearchResult, null, 2));

  // Use Case 3: Search with fuzzy match (typo in name)
  console.log('\n\n🔍 USE CASE 3: Smart fuzzy matching (typo in name)');
  console.log('-'.repeat(60));
  
  const fuzzySearchCriteria = {
    firstName: 'Alise',  // Intentional typo
    lastName: 'Williams',
    dateOfBirth: '1995-03-25'
  };

  console.log('Searching for (with typo):', JSON.stringify(fuzzySearchCriteria, null, 2));
  const fuzzySearchResult = await apiRequest('GET', 
    `/api/members/search?${new URLSearchParams(fuzzySearchCriteria)}`);
  console.log('Result:', JSON.stringify(fuzzySearchResult, null, 2));

  // Use Case 4: Search with minimum fields (no exact match, top 5 closest)
  console.log('\n\n🔍 USE CASE 4: Search with minimum fields - Top 5 closest matches');
  console.log('-'.repeat(60));
  
  const minimalSearchCriteria = {
    lastName: 'Smith',  // Common last name
    dateOfBirth: '1985-08-20'  // Close to but not exact
  };

  console.log('Searching for:', JSON.stringify(minimalSearchCriteria, null, 2));
  const minimalSearchResult = await apiRequest('GET', 
    `/api/members/search?${new URLSearchParams(minimalSearchCriteria)}`);
  console.log('Result:', JSON.stringify(minimalSearchResult, null, 2));

  // Use Case 5: Duplicate detection
  console.log('\n\n🚫 USE CASE 5: Duplicate detection');
  console.log('-'.repeat(60));
  
  console.log('Attempting to create duplicate member...');
  const duplicateResult = await apiRequest('POST', '/api/members', newMember);
  console.log('Result:', JSON.stringify(duplicateResult, null, 2));

  // Use Case 6: Get all members
  console.log('\n\n📋 USE CASE 6: List all members');
  console.log('-'.repeat(60));
  
  const allMembers = await apiRequest('GET', '/api/members');
  console.log(`Total members: ${allMembers.count}`);
  console.log('Members:', JSON.stringify(allMembers.data.map(m => ({
    id: m.id,
    name: `${m.firstName} ${m.lastName}`,
    dob: m.dateOfBirth
  })), null, 2));

  console.log('\n' + '='.repeat(60));
  console.log('✅ Demo completed successfully!');
  console.log('='.repeat(60) + '\n');
}

async function main() {
  try {
    await axios.get(`${API_BASE_URL}/health`);
  } catch (error) {
    console.error('❌ Server is not running. Please start the server first:');
    console.error('   npm start');
    process.exit(1);
  }

  await runDemo();
}

main().catch(error => {
  console.error('❌ Error running demo:', error.message);
  process.exit(1);
});
