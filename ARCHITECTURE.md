# HealthDesk Architecture & Registration Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Angular 17)                        │
│  http://localhost:4200/register                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ • Form Validation (Angular FormBuilder)                      │   │
│  │ • Error Display                                              │   │
│  │ • Loading State Management                                   │   │
│  │ • Auto-login on Registration                                │   │
│  └─────────────────────────────────────────────────────────────┘   │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ HTTP POST /api/v1/auth/register/
             │ {email, password, first_name, last_name, ...}
             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Django + DRF)                            │
│  http://localhost:8000/api/v1/auth/register/                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 1. Validate Serializer (RegisterSerializer)                │   │
│  │    • Check email format                                     │   │
│  │    • Check password strength                               │   │
│  │    • Check email not already registered                    │   │
│  │                                                             │   │
│  │ 2. Hash Password (bcrypt)                                  │   │
│  │                                                             │   │
│  │ 3. Create User Document in MongoDB                         │   │
│  │                                                             │   │
│  │ 4. Generate JWT Tokens                                     │   │
│  │    • access_token (60 min expiry)                         │   │
│  │    • refresh_token (7 day expiry)                         │   │
│  │                                                             │   │
│  │ 5. Return Response with user data + tokens                │   │
│  └─────────────────────────────────────────────────────────────┘   │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ HTTP 201 CREATED
             │ {user: {...}, tokens: {...}}
             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    MONGODB (healthdesk_dev)                          │
│  Database: healthdesk_dev                                            │
│  Collection: users                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ {                                                            │   │
│  │   "_id": ObjectId("..."),                                  │   │
│  │   "email": "john@example.com",                            │   │
│  │   "first_name": "John",                                   │   │
│  │   "last_name": "Doe",                                     │   │
│  │   "password_hash": "bcrypt_hash...",                      │   │
│  │   "role": "PATIENT",                                      │   │
│  │   "blood_group": "O+",                                    │   │
│  │   "created_at": ISODate("2026-05-23T..."),              │   │
│  │   "is_active": true,                                      │   │
│  │   "is_verified": false                                    │   │
│  │ }                                                          │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
             ↑
             │ Save to localStorage
             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      BROWSER STORAGE                                 │
│  localStorage:                                                       │
│  • hd_access: eyJhbGc... (JWT token)                                │
│  • hd_refresh: eyJhbGc... (JWT refresh token)                       │
│  • hd_user: {id, email, role, ...}                                  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Detailed Registration Flow

### 1️⃣ User Fills Registration Form

```
┌─ Registration Component ─────────────────────┐
│                                               │
│  Form Fields (Client-side validation):       │
│  ✓ First Name (required, max 100)           │
│  ✓ Last Name (required, max 100)            │
│  ✓ Email (required, valid format)           │
│  ✓ Phone (optional)                         │
│  ✓ Blood Group (dropdown)                   │
│  ✓ Role (radio: Patient/Doctor/Donor)      │
│  ✓ Password (required, min 8 chars)         │
│  ✓ Confirm Password (must match)            │
│                                               │
│  User clicks: "Create Account"               │
└───────────────────┬─────────────────────────┘
                    │
         ✓ Form valid? (client checks)
                    │
                   YES
                    ↓
         Submit to Backend
```

### 2️⃣ Backend Receives Request

```
POST /api/v1/auth/register/
Content-Type: application/json

{
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "Test@1234",
  "password2": "Test@1234",
  "phone": "+91 9876543210",
  "blood_group": "O+",
  "role": "PATIENT"
}
```

### 3️⃣ Backend Validation

```
RegisterSerializer validates:

├─ email
│  ├─ Required? ✓
│  ├─ Valid format? ✓
│  └─ Already exists in MongoDB? NO → Proceed
│
├─ password
│  ├─ Required? ✓
│  ├─ Min 8 characters? ✓
│  ├─ Not common password? ✓ (Django validator)
│  └─ password == password2? ✓
│
├─ first_name
│  ├─ Required? ✓
│  └─ Max 100 chars? ✓
│
└─ last_name
   ├─ Required? ✓
   └─ Max 100 chars? ✓

All valid? → Proceed to create user
```

### 4️⃣ User Created in MongoDB

```
UserDocument.create({
  email: "john@example.com",
  first_name: "John",
  last_name: "Doe",
  password_hash: bcrypt.hash("Test@1234"),  ← Never stored plaintext!
  phone: "+91 9876543210",
  blood_group: "O+",
  role: "PATIENT",
  is_active: true,
  is_verified: false,
  created_at: datetime.now(),
  updated_at: datetime.now(),
  last_login: null
})

↓ Returns:
{
  "_id": "ObjectId(...)",
  "email": "john@example.com",
  ... (password_hash NOT returned)
}
```

### 5️⃣ JWT Tokens Generated

```
generate_tokens({
  "id": "ObjectId(...)",
  "email": "john@example.com",
  "role": "PATIENT",
  "full_name": "John Doe"
})

↓ Returns:
{
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Access Token: Valid for 60 minutes
Refresh Token: Valid for 7 days
```

### 6️⃣ Response Sent to Frontend

```
HTTP 201 CREATED
Content-Type: application/json

{
  "success": true,
  "message": "Account created successfully. Welcome to HealthDesk!",
  "data": {
    "user": {
      "id": "ObjectId(...)",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "PATIENT",
      "blood_group": "O+",
      "created_at": "2026-05-23T10:00:00Z"
    },
    "tokens": {
      "access": "eyJhbGc...",
      "refresh": "eyJhbGc..."
    }
  }
}
```

### 7️⃣ Frontend Saves Session

```
AuthService.saveSession(user, tokens):

localStorage.setItem('hd_access', tokens.access)
localStorage.setItem('hd_refresh', tokens.refresh)
localStorage.setItem('hd_user', JSON.stringify(user))
currentUser.set(user)

Display: ✓ Success toast "Account created successfully!"

↓ After 500ms:
router.navigate(['/dashboard'])
```

### 8️⃣ User Logged In on Dashboard

```
Dashboard component loads:
├─ authGuard checks if logged in ✓
├─ Loads user from currentUser signal
├─ Shows "Welcome, John Doe!"
└─ Displays personalized content
```

---

## Error Handling Flow

```
Registration Error Scenarios:

┌─ Invalid Email Format ──────────────────┐
│ Error: "Enter a valid email address."   │
│ HTTP: 400 Bad Request                   │
└────────────────────────────────────────┘

┌─ Email Already Exists ──────────────────┐
│ Error: "Email already registered"       │
│ HTTP: 400 Bad Request                   │
└────────────────────────────────────────┘

┌─ Passwords Don't Match ─────────────────┐
│ Error: "Passwords do not match."        │
│ HTTP: 400 Bad Request                   │
└────────────────────────────────────────┘

┌─ Password Too Weak ─────────────────────┐
│ Error: "Password too similar to name"   │
│ or "This password is too common"        │
│ HTTP: 400 Bad Request                   │
└────────────────────────────────────────┘

┌─ Server Error ──────────────────────────┐
│ Error: "Registration failed."           │
│ HTTP: 500 Internal Server Error         │
└────────────────────────────────────────┘

┌─ Network Error ─────────────────────────┐
│ Error: "Cannot reach server..."         │
│ HTTP: 0 (No connection)                 │
└────────────────────────────────────────┘

All errors:
1. Display error toast to user
2. Highlight invalid fields
3. Allow user to correct and retry
```

---

## Data Flow Diagram

```
User's Browser              Django Backend          MongoDB
    │                             │                    │
    │ 1. Fill Form                │                    │
    ├─────────────────────────────>│                    │
    │                             │                    │
    │ 2. POST /register           │                    │
    ├─────────────────────────────>│ 3. Validate       │
    │                             │                    │
    │                             │ 4. Hash password   │
    │                             │                    │
    │                             │ 5. Create user     │
    │                             ├───────────────────>│
    │                             │                    │ 6. Insert doc
    │                             │<───────────────────┤
    │                             │                    │
    │ 7. Response with tokens     │                    │
    │<─────────────────────────────┤                    │
    │                             │                    │
    │ 8. Save to localStorage     │                    │
    │                             │                    │
    │ 9. Auto-login               │                    │
    │                             │                    │
    │ 10. Redirect to dashboard   │                    │
```

---

## Security Measures

```
🔒 Password Security
├─ Minimum 8 characters
├─ Strength validation (Django validators)
├─ Bcrypt hashing (not plaintext storage)
└─ Never returned in API responses

🔐 JWT Token Security
├─ Signed with SECRET_KEY
├─ Access token: 60 min expiry
├─ Refresh token: 7 day expiry
├─ Embedded claims: email, role, user_id
└─ Sent via Authorization header

🛡️ CORS Security
├─ Whitelist: localhost:4200, 127.0.0.1:4200
├─ Credentials allowed
└─ No wildcard origins

🔑 Email Uniqueness
├─ MongoDB unique index on email
├─ Case-insensitive comparison
└─ Prevents duplicate accounts
```

---

## Status Codes

```
201 CREATED
✓ Registration successful
✓ User created, tokens returned

400 BAD REQUEST
✗ Validation failed (email format, password match, etc.)
✗ Email already exists
✗ Invalid input data

500 INTERNAL SERVER ERROR
✗ Database connection failed
✗ Unexpected server error

0 (Network Error)
✗ Cannot reach Django backend
✗ Network connection failed
```
