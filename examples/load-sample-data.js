#!/usr/bin/env node

/**
 * Script to load sample data into the EMPI system
 * Usage: node examples/load-sample-data.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';
const SAMPLE_DATA_PATH = path.join(__dirname, '../data/sample-data.json');

async function loadSampleData() {
  try {
    console.log('🚀 Loading sample data into EMPI system...\n');

    // Read sample data
    const sampleData = JSON.parse(fs.readFileSync(SAMPLE_DATA_PATH, 'utf8'));

    let successCount = 0;
    let failCount = 0;

    // Load each member
    for (const member of sampleData) {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/api/members/force`,
          member
        );

        if (response.data.success) {
          console.log(`✅ Created: ${member.firstName} ${member.lastName} (ID: ${response.data.data.id})`);
          successCount++;
        } else {
          console.log(`❌ Failed: ${member.firstName} ${member.lastName}`);
          failCount++;
        }
      } catch (error) {
        console.error(`❌ Error creating ${member.firstName} ${member.lastName}:`, error.message);
        failCount++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Success: ${successCount}`);
    console.log(`   ❌ Failed: ${failCount}`);
    console.log(`   📝 Total: ${sampleData.length}`);

  } catch (error) {
    console.error('❌ Error loading sample data:', error.message);
    process.exit(1);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await axios.get(`${API_BASE_URL}/health`);
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.error('❌ Server is not running. Please start the server first:');
    console.error('   npm start');
    process.exit(1);
  }

  await loadSampleData();
}

main();
