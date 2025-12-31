# EMPI API Usage Examples

## Base URL
```
http://localhost:3000
```

## 1. Create a New Member

### Request
```bash
curl -X POST http://localhost:3000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "gender": "male",
    "phoneNumber": "555-1234",
    "email": "john.doe@example.com",
    "ssn": "123-45-6789",
    "address": {
      "street": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zipCode": "62701"
    }
  }'
```

### Response (Success - 201)
```json
{
  "success": true,
  "message": "Member created successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "gender": "male",
    "phoneNumber": "555-1234",
    "email": "john.doe@example.com",
    "ssn": "123-45-6789",
    "address": {
      "street": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zipCode": "62701"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Response (Duplicate Detected - 409)
```json
{
  "success": false,
  "message": "Potential duplicate found",
  "potentialDuplicate": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "matchScore": 0.98
  }
}
```

## 2. Search for Members (Exact Match)

### Request
```bash
curl -X GET "http://localhost:3000/api/members/search?firstName=John&lastName=Doe&dateOfBirth=1990-05-15"
```

### Response (Exact Match Found - 200)
```json
{
  "success": true,
  "exactMatch": true,
  "count": 1,
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-15",
      "gender": "male",
      "phoneNumber": "555-1234",
      "email": "john.doe@example.com",
      "matchScore": 1.0,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

## 3. Search with Minimum Fields (Fuzzy Match)

### Request
```bash
curl -X GET "http://localhost:3000/api/members/search?lastName=Doe&dateOfBirth=1990-05-15"
```

### Response (No Exact Match - Top 5 Closest - 200)
```json
{
  "success": true,
  "exactMatch": false,
  "count": 3,
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-15",
      "matchScore": 0.92,
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "firstName": "Jane",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-16",
      "matchScore": 0.85,
      "createdAt": "2024-01-15T11:00:00.000Z"
    },
    {
      "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
      "firstName": "Jonathan",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-20",
      "matchScore": 0.72,
      "createdAt": "2024-01-15T11:30:00.000Z"
    }
  ]
}
```

## 4. Search with Typo (Smart Fuzzy Matching)

### Request
```bash
curl -X GET "http://localhost:3000/api/members/search?firstName=Jon&lastName=Do&dateOfBirth=1990-05-15"
```

### Response
```json
{
  "success": true,
  "exactMatch": false,
  "count": 2,
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-15",
      "matchScore": 0.88,
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

## 5. Get Member by ID

### Request
```bash
curl -X GET http://localhost:3000/api/members/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### Response (200)
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "gender": "male",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## 6. Get All Members

### Request
```bash
curl -X GET http://localhost:3000/api/members
```

### Response (200)
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-05-15"
    }
  ]
}
```

## 7. Update Member

### Request
```bash
curl -X PUT http://localhost:3000/api/members/a1b2c3d4-e5f6-7890-abcd-ef1234567890 \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "555-9999",
    "email": "john.new@example.com"
  }'
```

### Response (200)
```json
{
  "success": true,
  "message": "Member updated successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "555-9999",
    "email": "john.new@example.com",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

## 8. Delete Member

### Request
```bash
curl -X DELETE http://localhost:3000/api/members/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### Response (200)
```json
{
  "success": true,
  "message": "Member deleted successfully"
}
```

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed: Required field 'lastName' is missing"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Member not found"
}
```

## Running the Examples

### Load Sample Data
```bash
npm install axios
node examples/load-sample-data.js
```

### Run Interactive Demo
```bash
node examples/demo.js
```
