# Database Setup Guide

The Patient EMPI system now uses **MongoDB** for persistent data storage. This guide covers setup options for both local development and production.

## 📋 Table of Contents

1. [Quick Start (Local MongoDB)](#quick-start-local-mongodb)
2. [MongoDB Atlas (Cloud)](#mongodb-atlas-cloud)
3. [Docker Setup](#docker-setup)
4. [Environment Configuration](#environment-configuration)
5. [PostgreSQL Alternative](#postgresql-alternative)
6. [Database Indexes](#database-indexes)
7. [Troubleshooting](#troubleshooting)

## 🚀 Quick Start (Local MongoDB)

### Option 1: Install MongoDB Locally

#### macOS
```bash
# Install MongoDB using Homebrew
brew tap mongodb/brew
brew install mongodb-community@7.0

# Start MongoDB service
brew services start mongodb-community@7.0

# Verify it's running
mongosh --eval "db.adminCommand('ping')"
```

#### Ubuntu/Debian
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongosh --eval "db.adminCommand('ping')"
```

#### Windows
1. Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer
3. MongoDB will start automatically as a Windows service

### Option 2: Use Docker

```bash
# Start MongoDB in Docker
docker run -d \
  --name patient-empi-mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=patient-empi \
  -v mongodb_data:/data/db \
  mongo:7.0

# Verify it's running
docker ps | grep mongodb
```

### Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env file
nano .env
```

Add MongoDB connection string:
```env
MONGODB_URI=mongodb://localhost:27017/patient-empi
```

### Install Dependencies and Start

```bash
# Install dependencies (includes mongoose)
npm install

# Start the application
npm start
```

You should see:
```
✅ MongoDB connected successfully
📍 Database: patient-empi
🚀 Patient EMPI server running on port 3000
```

## ☁️ MongoDB Atlas (Cloud)

MongoDB Atlas provides free cloud-hosted MongoDB with no installation required.

### Step 1: Create Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a free cluster (M0 - Free tier)

### Step 2: Setup Database Access
1. Go to "Database Access"
2. Click "Add New Database User"
3. Create username and password (save these!)
4. Set role to "Read and write to any database"

### Step 3: Setup Network Access
1. Go to "Network Access"
2. Click "Add IP Address"
3. For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific IP addresses

### Step 4: Get Connection String
1. Go to "Database" → "Connect"
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your actual password

### Step 5: Configure Application

Update `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/patient-empi?retryWrites=true&w=majority
```

**Important**: Replace:
- `username` with your database user
- `password` with your database password
- `cluster0.xxxxx` with your cluster URL

### Start Application
```bash
npm start
```

## 🐳 Docker Setup (Complete Stack)

Use Docker Compose to run both API and MongoDB:

```bash
# Build and start both services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Stop services
docker-compose down

# Stop and remove data volumes
docker-compose down -v
```

The `docker-compose.yml` includes:
- MongoDB service on port 27017
- API service on port 3000
- Persistent volume for database data
- Health checks for both services
- Automatic connection between services

## ⚙️ Environment Configuration

### Development (.env)
```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=info

# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/patient-empi

# Or MongoDB Atlas
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/patient-empi?retryWrites=true&w=majority
```

### Production
```env
PORT=3000
NODE_ENV=production
LOG_LEVEL=error

# Use MongoDB Atlas or dedicated MongoDB server
MONGODB_URI=mongodb+srv://production-user:secure-password@prod-cluster.mongodb.net/patient-empi?retryWrites=true&w=majority
```

### Connection String Formats

**Local MongoDB:**
```
mongodb://localhost:27017/patient-empi
```

**MongoDB with Auth:**
```
mongodb://username:password@localhost:27017/patient-empi?authSource=admin
```

**MongoDB Atlas:**
```
mongodb+srv://username:password@cluster.mongodb.net/patient-empi?retryWrites=true&w=majority
```

**MongoDB Replica Set:**
```
mongodb://host1:27017,host2:27017,host3:27017/patient-empi?replicaSet=rs0
```

## 🐘 PostgreSQL Alternative

If you prefer PostgreSQL, here's how to implement it:

### 1. Install Dependencies
```bash
npm install pg sequelize
npm uninstall mongoose
```

### 2. Create PostgreSQL Model

Create `src/models/Member.js`:
```javascript
const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://localhost:5432/patient_empi', {
  logging: false
});

const Member = sequelize.define('Member', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dateOfBirth: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ssn: DataTypes.STRING,
  gender: DataTypes.STRING,
  phoneNumber: DataTypes.STRING,
  email: DataTypes.STRING,
  address: DataTypes.JSONB,
  medicalRecordNumber: DataTypes.STRING
}, {
  indexes: [
    { fields: ['lastName', 'dateOfBirth'] },
    { fields: ['firstName', 'lastName', 'dateOfBirth'] }
  ]
});

module.exports = { sequelize, Member };
```

### 3. Update Connection

Create `src/config/database.js`:
```javascript
const { sequelize } = require('../models/Member');

async function connectDB() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('✅ PostgreSQL connected successfully');
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error);
    process.exit(1);
  }
}

module.exports = { connectDB };
```

### 4. Environment
```env
DATABASE_URL=postgres://username:password@localhost:5432/patient_empi
```

## 📊 Database Indexes

The MongoDB schema includes optimized indexes for common queries:

```javascript
// Single field indexes
- firstName (ascending)
- lastName (ascending)
- dateOfBirth (ascending)
- ssn (sparse index)
- medicalRecordNumber (sparse index)

// Compound indexes
- lastName + dateOfBirth (common search)
- firstName + lastName + dateOfBirth (detailed search)
```

These indexes dramatically improve search performance for:
- Member lookups by name
- Date of birth searches
- Fuzzy matching operations

## 🔍 Troubleshooting

### Issue: "MongoServerError: connect ECONNREFUSED"

**Solution:**
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
brew services start mongodb-community@7.0  # macOS
sudo systemctl start mongod                # Linux
```

### Issue: "Authentication failed"

**Solutions:**
1. Check username and password in connection string
2. Ensure user has correct permissions
3. URL encode special characters in password:
   ```javascript
   const password = encodeURIComponent('my@password');
   const uri = `mongodb+srv://user:${password}@cluster.mongodb.net/db`;
   ```

### Issue: "MongoNetworkError: connection timed out"

**Solutions:**
1. Check MongoDB Atlas network access whitelist
2. Verify firewall settings
3. Check if MongoDB port (27017) is open

### Issue: Tests failing with "Database already connected"

**Solution:** Tests now properly connect/disconnect:
```bash
# Use separate test database
MONGODB_URI=mongodb://localhost:27017/patient-empi-test npm test
```

### Issue: "Could not connect to any servers"

**Solutions:**
1. Verify MongoDB is installed and running
2. Check connection string format
3. Test connection with mongosh:
   ```bash
   mongosh "mongodb://localhost:27017/patient-empi"
   ```

### View MongoDB Data

```bash
# Connect to MongoDB
mongosh patient-empi

# View all members
db.members.find().pretty()

# Count documents
db.members.countDocuments()

# View indexes
db.members.getIndexes()

# Clear all data
db.members.deleteMany({})
```

## 📈 Performance Tips

1. **Use indexes** - Already configured for common queries
2. **Connection pooling** - Configured in database.js (maxPoolSize: 10)
3. **Lean queries** - Used in repository for better performance
4. **Projection** - Only fetch needed fields in large datasets
5. **Pagination** - Implement for large result sets

## 🔐 Security Best Practices

1. **Never commit .env** - Already in .gitignore
2. **Use strong passwords** - Especially for production
3. **Limit network access** - Whitelist specific IPs in Atlas
4. **Use separate databases** - Development, testing, production
5. **Enable authentication** - Always use auth in production
6. **Encrypt connections** - MongoDB Atlas uses TLS by default

## 📝 Database Migrations

For schema changes in production:

```javascript
// Create migration script: migrations/001_add_field.js
const { connectDB } = require('../src/config/database');
const Member = require('../src/models/Member');

async function migrate() {
  await connectDB();
  
  // Add new field to existing documents
  await Member.updateMany(
    { newField: { $exists: false } },
    { $set: { newField: 'default' } }
  );
  
  console.log('Migration complete');
  process.exit(0);
}

migrate();
```

## 🎯 Next Steps

1. **Backup Strategy** - Set up automated backups
2. **Monitoring** - Configure MongoDB monitoring
3. **Scaling** - Consider replica sets for production
4. **Caching** - Implement Redis for frequently accessed data

## 📚 Additional Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Atlas Tutorial](https://docs.atlas.mongodb.com/getting-started/)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/administration/production-notes/)

---

**Questions?** Check the main [README.md](README.md) or open an issue on GitHub.
