# Patient EMPI (Enterprise Master Patient Index)

A robust, configurable Enterprise Master Patient Index system with intelligent fuzzy matching algorithms for accurate patient identification and deduplication.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)

## 🎯 Overview

This Patient EMPI system provides healthcare organizations with a powerful solution for managing patient identities across multiple systems. It features:

- **Configurable Member Schema**: Define your own patient attributes and search criteria
- **Smart Fuzzy Matching**: Advanced algorithms using Levenshtein distance and weighted scoring
- **Duplicate Detection**: Automatic identification of potential duplicates during creation
- **Top-N Matching**: Returns top 5 closest matches when exact match isn't found
- **RESTful API**: Complete CRUD operations with comprehensive validation
- **Comprehensive Testing**: Full unit and integration test coverage

## 📋 Features

### ✅ Use Cases Implemented

1. **Create New Member** - Add patients with configurable member information
2. **Search Members** - Find patients using minimum required fields (configurable)
3. **Smart Matching** - Intelligent algorithms to find the right patient with partial information
4. **Fuzzy Matching** - Returns top 5 closest matches when exact match not found
5. **Duplicate Detection** - Prevents duplicate entries with configurable thresholds
6. **Full CRUD Operations** - Create, Read, Update, Delete operations
7. **Tests & Examples** - Comprehensive test suite and usage examples

## 🚀 Quick Start

### Prerequisites

- Node.js >= 14.0.0
- npm >= 6.0.0
- MongoDB >= 5.0 (local) or MongoDB Atlas account

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd patient-empi
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up MongoDB**

**Option A: Local MongoDB**
```bash
# macOS
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0

# Ubuntu/Debian
sudo apt-get install mongodb-org
sudo systemctl start mongod

# Windows - Download from mongodb.com
```

**Option B: MongoDB Atlas (Cloud - Free)**
- Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get connection string

See [DATABASE_SETUP.md](DATABASE_SETUP.md) for detailed instructions.

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env and add your MongoDB URI
```

5. **Start the server**
```bash
npm start
```

The server will start on `http://localhost:3000`

### Development Mode

```bash
npm run dev
```

## 📖 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Create Member
```http
POST /api/members
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-05-15",
  "gender": "male",
  "phoneNumber": "555-1234",
  "email": "john.doe@example.com"
}
```

#### Search Members
```http
GET /api/members/search?lastName=Doe&dateOfBirth=1990-05-15
```

#### Get All Members
```http
GET /api/members
```

#### Get Member by ID
```http
GET /api/members/:id
```

#### Update Member
```http
PUT /api/members/:id
Content-Type: application/json

{
  "phoneNumber": "555-9999"
}
```

#### Delete Member
```http
DELETE /api/members/:id
```

For detailed API examples with responses, see [API_EXAMPLES.md](examples/API_EXAMPLES.md)

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Integration Tests Only
```bash
npm run test:integration
```

### Test Coverage
```bash
npm test
```

Coverage reports are generated in the `coverage/` directory.

## 📊 Configuration

### Member Schema

The member schema is fully configurable via [config/memberSchema.json](config/memberSchema.json):

```json
{
  "fields": [
    {
      "name": "firstName",
      "type": "string",
      "required": true,
      "searchable": true,
      "weight": 0.2
    }
  ],
  "searchCriteria": {
    "minimumFields": ["lastName", "dateOfBirth"]
  },
  "matchingThreshold": 0.75,
  "topMatchesCount": 5
}
```

#### Configuration Options:

- **fields**: Define all patient attributes
  - `name`: Field name
  - `type`: Data type (string, date, object)
  - `required`: Whether field is required for creation
  - `searchable`: Whether field can be used in search
  - `weight`: Importance in matching algorithm (0-1)
  - `exactMatch`: Requires exact match (useful for SSN)

- **searchCriteria.minimumFields**: Minimum fields required for search
- **matchingThreshold**: Score threshold for exact match (0-1, default: 0.75)
- **topMatchesCount**: Number of closest matches to return (default: 5)

## 🔍 Matching Algorithm

The system uses a sophisticated multi-factor matching algorithm:

1. **String Similarity**: Levenshtein distance for fuzzy text matching
2. **Date Similarity**: Graduated scoring (exact > year+month > year)
3. **Weighted Scoring**: Each field contributes based on configured weight
4. **Normalization**: Handles case, whitespace, and formatting differences

### Match Score Calculation

```
Score = Σ (Field_Similarity × Field_Weight) / Total_Weight
```

- Score >= 0.75 (default): Exact match
- Score < 0.75: Returns top 5 closest matches sorted by score

## 📁 Project Structure

```
patient-empi/
├── config/
│   └── memberSchema.json      # Configurable member schema
├── src/
│   ├── routes/
│   │   └── members.js         # API routes
│   ├── services/
│   │   ├── memberService.js   # Business logic
│   │   └── matchingService.js # Matching algorithms
│   ├── repositories/
│   │   └── memberRepository.js # Data access
│   ├── utils/
│   │   └── configManager.js   # Configuration management
│   └── server.js              # Express server setup
├── tests/
│   ├── unit/                  # Unit tests
│   │   ├── configManager.test.js
│   │   └── matchingService.test.js
│   └── integration/           # Integration tests
│       └── members.test.js
├── examples/
│   ├── demo.js               # Interactive demo script
│   ├── load-sample-data.js   # Sample data loader
│   └── API_EXAMPLES.md       # Detailed API examples
├── data/
│   └── sample-data.json      # Sample patient data
├── package.json
└── README.md
```

## 🎮 Usage Examples

### 1. Load Sample Data

```bash
npm install axios  # Required for example scripts
node examples/load-sample-data.js
```

### 2. Run Interactive Demo

```bash
node examples/demo.js
```

This demonstrates all use cases:
- Creating members
- Exact match search
- Fuzzy matching with typos
- Top 5 closest matches
- Duplicate detection

### 3. Manual Testing with cURL

See [examples/API_EXAMPLES.md](examples/API_EXAMPLES.md) for comprehensive cURL examples.

## 🔧 Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (persistent storage)
- **Mongoose** - MongoDB ODM
- **fast-levenshtein** - String similarity algorithm
- **express-validator** - Request validation
- **Jest** - Testing framework
- **Supertest** - HTTP assertion library
- **UUID** - Unique identifier generation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger

## 🏗️ Architecture

### Layered Architecture

```
┌─────────────────────────────────┐
│         API Routes              │
│    (Express Controllers)        │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│      Service Layer              │
│  (Business Logic & Validation)  │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│    Repository Layer             │
│     (Data Access)               │
└─────────────────────────────────┘
```

### Key Components
MongoDB data access with Mongoose
- **MemberService**: Business logic and orchestration
- **MatchingService**: Fuzzy matching algorithms
- **Routes**: RESTful API endpoints
- **Database**: MongoDB connection and management and orchestration
- **MatchingService**: Fuzzy matching algorithms
- **Routes**: RESTful API endpoints

## 🔐 Security Features

- **Helmet.js**: Secure HTTP headers
- **Input Validation**: Comprehensive validation using express-validator
- **CORS**: Configurable cross-origin policies
- **Environment Variables**: Sensitive configuration via .env

## 🚀 Deployment

### Docker (Optional)

```dockerfile
FROM node:14-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables

```env
PORT=3000
NODE_ENV=production
LOG_LEVEL=info
```

## 📈 Future Enhancements
Advanced MongoDB queries and aggregations
- [ ] Database replication and sharding
- [ ] Authentication & Authorization (JWT)
- [ ] Audit logging with MongoDB change streams
- [ ] Export/Import functionality
- [ ] Advanced analytics dashboard
- [ ] Machine learning-based matching
- [ ] HL7 FHIR compliance
- [ ] Multi-tenant support
- [ ] Redis caching layer
- [ ] Multi-tenant support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

Created as an Enterprise Master Patient Index reference implementation.

## 📧 Support

For questions or issues, please open an issue on GitHub.

## 🙏 Acknowledgments

- Healthcare industry standards for EMPI design
- Open-source community for excellent tools and libraries
system uses MongoDB for persistent data storage. See [DATABASE_SETUP.md](DATABASE_SETUP.md) for setup instructions. For production use, consider MongoDB Atlas or a managed MongoDB service with proper backup and
---

**Note**: This is an in-memory implementation suitable for development and demonstration. For production use, integrate with a persistent database and implement proper security measures.
