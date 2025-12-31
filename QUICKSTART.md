# Quick Start Guide - Patient EMPI

This guide will get you up and running with the Patient EMPI system in under 5 minutes.

## Prerequisites

- Node.js 14+ installed
- MongoDB installed locally OR MongoDB Atlas account (free)
- npm or yarn package manager
- Terminal/Command prompt

## Step 1: Setup MongoDB (2 minutes)

### Option A: Quick MongoDB with Docker (Easiest)
```bash
docker run -d --name mongodb -p 27017:27017 mongo:7.0
```

### Option B: Install MongoDB Locally
```bash
# macOS
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0

# Ubuntu/Debian
sudo apt-get install mongodb-org
sudo systemctl start mongod
```

### Option C: MongoDB Atlas (Cloud - Free)
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster (M0)
3. Get connection string
4. Add to `.env` file

See [DATABASE_SETUP.md](DATABASE_SETUP.md) for detailed instructions.

## Step 2: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <repository-url>
cd patient-empi

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# For local MongoDB (default)
# MONGODB_URI=mongodb://localhost:27017/patient-empi

# For MongoDB Atlas, edit .env and add your connection string
# nano .env
```

## Step 3: Start the Server (30 seconds)

✅ MongoDB connected successfully
📍 Database: patient-empi
🚀 Patient EMPI server running on port 3000
📍 API: http://localhost:3000
💚 Health: http://localhost:3000/health
```

## Step 4
🚀 Patient EMPI server running on port 3000
📍 API: http://localhost:3000
💚 Health: http://localhost:3000/health
```

## Step 3: Test the API (1 minute)

Open a new terminal and test the health endpoint:

```bash
curl http://localhost:3000/health
```5

## Step 4: Load Sample Data (1 minute)

```bash
# Install axios (needed for examples)
npm install axios

# Load sample data
node examples/load-sample-data.js
```6

## Step 5: Run the Demo (1 minute)

```bash
node examples/demo.js
```

This will demonstrate all features:
- Creating members
- Searching with exact match
- Fuzzy matching
- Finding top 5 closest matches
- Duplicate detection

## Quick API Tests

### Create a Member
```bash
curl -X POST http://localhost:3000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "gender": "male"
  }'
```

### Search for a Member
```bash
curl "http://localhost:3000/api/members/search?lastName=Doe&dateOfBirth=1990-05-15"
```

### Get All Members
```bash
curl http://localhost:3000/api/members
```

## Using Docker (Alternative)

If you prefer Docker for everything:

```bash
# Start MongoDB and API together
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop
docker-compose down
```

This starts both MongoDB and the API service automatically!

## Running Tests

```bash
# Run all tests
npm test

# Run in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

## Next Steps
DATABASE_SETUP.md](DATABASE_SETUP.md) for MongoDB configuration options
- Check [API_EXAMPLES.md](examples/API_EXAMPLES.md) for comprehensive API usage
- Explore [memberSchema.json](config/memberSchema.json) to configure your fields
- Review the matching algorithm in [src/services/matchingService.js](src/services/matchingService.js)

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
brew services start mongodb-community@7.0  # macOS
sudo systemctl start mongod                # Linux

# Or use Docker
docker run -d --name mongodb -p 27017:27017 mongo:7.0
```

### Can't Connect to Database
1. Verify MongoDB is running: `mongosh --eval "db.adminCommand('ping')"`
2. Check `.env` file has correct `MONGODB_URI`
3. For Atlas, verify IP whitelist and credentialsing algorithm in [src/services/matchingService.js](src/services/matchingService.js)

## Troubleshooting

### Port Already in Use
If port 3000 is busy, change it in `.env`:
```env
PORT=3001
```

### Module Not Found
Make sure you ran:
```bash
npm install
```

### Tests Failing
Ensure the server is not running when you run tests:
```bash
# Stop the server first (Ctrl+C)
npm test
```

## Common Commands

```bash
npm start          # Start the server
npm run dev        # Start with auto-reload (nodemon)
npm test           # Run all tests
npm run lint       # Run linter
```

## Support

- Issues: Open a GitHub issue
- Documentation: See README.md
- Examples: Check the examples/ directory

---

**You're ready to go!** 🚀

The EMPI system is now running and ready to handle patient records with intelligent matching.
