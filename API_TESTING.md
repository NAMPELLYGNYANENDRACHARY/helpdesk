# 🧪 HealthDesk API Testing Guide

## Quick API Reference

### Base URL
```
http://localhost:8000/api/v1
```

---

## 📝 Registration API

### Endpoint
```
POST /auth/register/
```

### Request
```json
{
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "Test@Pass123",
  "password2": "Test@Pass123",
  "phone": "+91 9876543210",
  "blood_group": "O+",
  "role": "PATIENT"
}
```

### Success Response (201 CREATED)
```json
{
  "success": true,
  "message": "Account created successfully. Welcome to HealthDesk!",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "PATIENT",
      "blood_group": "O+",
      "created_at": "2026-05-23T10:00:00Z"
    },
    "tokens": {
      "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

### Error Responses

#### Email Validation Error (400)
```json
{
  "success": false,
  "message": "Registration failed.",
  "errors": {
    "email": ["An account with this email address already exists."]
  }
}
```

#### Password Validation Error (400)
```json
{
  "success": false,
  "message": "Registration failed.",
  "errors": {
    "password": ["Passwords do not match."]
  }
}
```

#### Network Error (0)
```
No response - Backend not running
```

---

## 🔑 Login API

### Endpoint
```
POST /auth/login/
```

### Request
```json
{
  "email": "john@example.com",
  "password": "Test@Pass123"
}
```

### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "PATIENT"
    },
    "tokens": {
      "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

### Error Response (401 UNAUTHORIZED)
```json
{
  "success": false,
  "message": "No account found with this email address."
}
```

---

## 🔐 Get Profile API

### Endpoint
```
GET /auth/profile/
```

### Headers
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "success": true,
  "message": "success",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+91 9876543210",
      "blood_group": "O+",
      "role": "PATIENT",
      "is_active": true,
      "created_at": "2026-05-23T10:00:00Z"
    }
  }
}
```

---

## 🔄 Testing with cURL

### Test Registration
```bash
curl -X POST http://localhost:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s)'@example.com",
    "first_name": "Test",
    "last_name": "User",
    "password": "Test@Pass123",
    "password2": "Test@Pass123",
    "phone": "+91 9876543210",
    "blood_group": "O+",
    "role": "PATIENT"
  }'
```

### Test Login (with previously registered email)
```bash
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Test@Pass123"
  }'
```

### Test Profile (requires token)
```bash
curl -X GET http://localhost:8000/api/v1/auth/profile/ \
  -H "Authorization: Bearer <your_access_token>" \
  -H "Content-Type: application/json"
```

---

## 🧪 Testing with Postman

### 1. Register
- **Method:** POST
- **URL:** `http://localhost:8000/api/v1/auth/register/`
- **Body (JSON):**
```json
{
  "email": "postman@example.com",
  "first_name": "Postman",
  "last_name": "User",
  "password": "Test@Pass123",
  "password2": "Test@Pass123",
  "phone": "+91 9876543210",
  "blood_group": "O+",
  "role": "PATIENT"
}
```

### 2. Copy access_token from response
```
response.data.tokens.access
```

### 3. Get Profile
- **Method:** GET
- **URL:** `http://localhost:8000/api/v1/auth/profile/`
- **Headers:**
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`

---

## 🐍 Testing with Python

```python
import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

# Registration
register_data = {
    "email": "python@example.com",
    "first_name": "Python",
    "last_name": "Test",
    "password": "Test@Pass123",
    "password2": "Test@Pass123",
    "phone": "+91 9876543210",
    "blood_group": "O+",
    "role": "PATIENT"
}

response = requests.post(
    f"{BASE_URL}/auth/register/",
    json=register_data
)

print("Status:", response.status_code)
print("Response:", json.dumps(response.json(), indent=2))

# Get tokens
tokens = response.json()['data']['tokens']
access_token = tokens['access']

# Login
login_data = {
    "email": "python@example.com",
    "password": "Test@Pass123"
}

response = requests.post(
    f"{BASE_URL}/auth/login/",
    json=login_data
)

print("Login Status:", response.status_code)
print("Login Response:", json.dumps(response.json(), indent=2))

# Get Profile
headers = {
    "Authorization": f"Bearer {access_token}",
    "Content-Type": "application/json"
}

response = requests.get(
    f"{BASE_URL}/auth/profile/",
    headers=headers
)

print("Profile Status:", response.status_code)
print("Profile:", json.dumps(response.json(), indent=2))
```

---

## 📊 Common Test Scenarios

### ✅ Successful Registration & Auto-Login
```
1. POST /auth/register/ with new email
2. Response: 201 CREATED with tokens
3. Save tokens to localStorage
4. Redirect to /dashboard
5. User is logged in
```

### ❌ Registration with Existing Email
```
1. POST /auth/register/ with duplicate email
2. Response: 400 BAD REQUEST
3. Error: "An account with this email already exists"
4. User cannot register
```

### ❌ Registration with Weak Password
```
1. POST /auth/register/ with weak password
2. Response: 400 BAD REQUEST
3. Error: "Password too common" or "Password too similar to name"
4. User must choose stronger password
```

### ❌ Registration with Mismatched Passwords
```
1. POST /auth/register/ with password != password2
2. Response: 400 BAD REQUEST
3. Error: "Passwords do not match"
4. User must re-enter matching passwords
```

### ❌ Login with Wrong Password
```
1. POST /auth/login/ with correct email, wrong password
2. Response: 401 UNAUTHORIZED
3. Error: "Incorrect password"
4. User cannot login
```

---

## 🔧 Field Validation Rules

### Email
- **Required:** Yes
- **Format:** Valid email (user@domain.com)
- **Unique:** Yes (must not exist)
- **Case-sensitive:** No (converted to lowercase)

### First Name / Last Name
- **Required:** Yes
- **Max Length:** 100 characters
- **Type:** String

### Password
- **Required:** Yes
- **Min Length:** 8 characters
- **Strength:** Must pass Django validators
  - Not too similar to name
  - Not common password
  - Not numeric only

### Phone
- **Required:** No (optional)
- **Format:** Any format
- **Max Length:** 15 characters

### Blood Group
- **Required:** No
- **Options:** A+, A-, B+, B-, AB+, AB-, O+, O-, UNKNOWN
- **Default:** UNKNOWN

### Role
- **Required:** No
- **Options:** PATIENT, DOCTOR, DONOR
- **Default:** PATIENT

---

## 📈 Response Codes

| Code | Meaning | Example |
|------|---------|---------|
| 201 | Created | Registration successful |
| 200 | OK | Login successful, Profile retrieved |
| 400 | Bad Request | Validation failed |
| 401 | Unauthorized | Wrong password, No token |
| 403 | Forbidden | Account deactivated |
| 404 | Not Found | User not found |
| 500 | Server Error | Database connection failed |
| 0 | No Connection | Django not running |

---

## 🎯 Quick Test Checklist

- [ ] Can register with valid data
- [ ] Get 201 CREATED response
- [ ] Tokens in response
- [ ] Cannot register with duplicate email
- [ ] Cannot register with weak password
- [ ] Cannot register with mismatched passwords
- [ ] Can login with registered email
- [ ] Can access profile with token
- [ ] Cannot access profile without token
- [ ] Error messages are clear

---

## 🚀 Advanced Testing

### Test with Thunderclient (VS Code)
```
Install: Thunderclient extension
Import collections, run all tests
```

### Test with REST Client (VS Code)
Create `test.rest` file:
```http
### Register
POST http://localhost:8000/api/v1/auth/register/
Content-Type: application/json

{
  "email": "test@example.com",
  "first_name": "Test",
  "last_name": "User",
  "password": "Test@Pass123",
  "password2": "Test@Pass123",
  "phone": "+91 9876543210",
  "blood_group": "O+",
  "role": "PATIENT"
}
```

Then right-click → "Send Request"

---

## 💡 Tips

1. **Use unique emails:** Add timestamp to email for testing
   - `test+2026053112345@example.com`

2. **Save tokens:** Copy from response for testing authenticated endpoints

3. **Check status first:** Always check `response.status_code` first

4. **Read error messages:** Server provides specific feedback

5. **Use Postman environment variables:** Save tokens in variables for reuse
