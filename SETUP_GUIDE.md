# HealthDesk - Complete Setup & Run Guide 🚀

## Prerequisites
- **Python 3.8+**
- **Node.js 18+** 
- **MongoDB** (running locally on port 27017)

---

## Part 1: Backend Setup (Django + MongoDB)

### Step 1: Verify MongoDB is Running
```bash
# Windows - MongoDB should be running as a service
# Check if MongoDB is accessible:
mongosh --eval "db.version()"
```
✅ If you see a version number, MongoDB is ready.

---

### Step 2: Set Up Python Virtual Environment
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it (Windows PowerShell)
venv\Scripts\Activate.ps1

# If that fails, use batch file instead:
venv\Scripts\Activate.bat

# Or use Command Prompt:
cmd.exe
venv\Scripts\Activate.bat
```

---

### Step 3: Install Python Dependencies
```bash
pip install -r requirements.txt
```

---

### Step 4: Initialize MongoDB Indexes
```bash
python manage.py shell
```

Then paste this:
```python
from apps.users.models import UserDocument
UserDocument.ensure_indexes()
print("✅ MongoDB indexes created!")
exit()
```

---

### Step 5: Run Django Development Server
```bash
python manage.py runserver
```

✅ Backend available at: **http://localhost:8000**

**Key endpoints:**
- `POST http://localhost:8000/api/v1/auth/register/` - Create account
- `POST http://localhost:8000/api/v1/auth/login/` - Login
- `GET http://localhost:8000/admin` - Django admin

---

## Part 2: Frontend Setup (Angular)

### Step 1: Navigate to Frontend
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start Angular Dev Server
```bash
npm start
```

✅ Frontend available at: **http://localhost:4200**

---

## Part 3: Test Registration (Full Flow)

### Step 1: Open Frontend
Navigate to: **http://localhost:4200/register**

### Step 2: Fill in Registration Form
- **First Name:** John
- **Last Name:** Doe
- **Email:** john@example.com
- **Phone:** +91 9876543210
- **Blood Group:** O+
- **I am a:** Patient
- **Password:** Test@1234 (min. 8 chars)
- **Confirm Password:** Test@1234

### Step 3: Click "Create Account"

### Expected Results:
✅ Account created successfully  
✅ Redirected to dashboard  
✅ Logged in automatically  

---

## Troubleshooting

### ❌ "Cannot register - network error"
**Solution:**
1. Verify Django is running on `http://localhost:8000`
2. Check browser console (F12) for exact error
3. Ensure CORS is enabled in `backend/healthdesk/settings.py`

### ❌ "MongoDB connection refused"
**Solution:**
```bash
# Make sure MongoDB is running
mongosh --eval "db.version()"

# If not running, start it:
# Windows: Services > MongoDB Server > Start
# Or in terminal:
mongod
```

### ❌ "Email already exists"
**Solution:**
Use a different email address or delete the user from MongoDB:
```bash
mongosh
use healthdesk_dev
db.users.deleteOne({email: "john@example.com"})
exit
```

### ❌ "Password too weak"
**Solution:**
Use password with min. 8 characters

---

## API Testing (Postman/cURL)

### Register New User
```bash
curl -X POST http://localhost:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "password": "Test@1234",
    "password2": "Test@1234",
    "phone": "+91 9876543210",
    "blood_group": "O+",
    "role": "PATIENT"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

---

## Project Structure

```
HealthDesk/
├── backend/
│   ├── apps/
│   │   └── users/          # Authentication & registration
│   │       ├── models.py   # User schema (MongoDB)
│   │       ├── views.py    # Auth endpoints
│   │       └── serializers.py  # Input validation
│   ├── core/
│   │   ├── db.py           # MongoDB connection
│   │   └── authentication.py  # JWT auth
│   └── healthdesk/
│       ├── settings.py     # Django config
│       └── api_router.py   # Route registry
│
├── frontend/
│   └── src/app/
│       ├── pages/register/ # Registration UI
│       ├── core/services/auth.service.ts  # API calls
│       └── app.routes.ts   # Route definitions
```

---

## Architecture Overview

### Registration Flow

```
User fills form (Frontend)
         ↓
Form validates (Angular FormBuilder)
         ↓
POST /api/v1/auth/register/ (HTTP)
         ↓
Backend validates (RegisterSerializer)
         ↓
Password hashing (bcrypt)
         ↓
Save to MongoDB
         ↓
Generate JWT tokens
         ↓
Response with tokens (Frontend)
         ↓
Save to localStorage
         ↓
Redirect to dashboard
```

---

## Database Schema (MongoDB)

**Collection:** `users`

```json
{
  "_id": "ObjectId",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+91 9876543210",
  "password_hash": "bcrypt_hashed_password",
  "role": "PATIENT",
  "blood_group": "O+",
  "is_active": true,
  "is_verified": false,
  "created_at": "2026-05-23T10:00:00Z",
  "updated_at": "2026-05-23T10:00:00Z",
  "last_login": null
}
```

---

## Key Technologies

| Component | Tech | Purpose |
|-----------|------|---------|
| **Frontend** | Angular 17 | Responsive UI |
| **Backend** | Django 4.2 | API server |
| **API** | Django REST Framework | REST endpoints |
| **Auth** | JWT (djangorestframework-simplejwt) | Token-based auth |
| **Password** | bcrypt | Secure hashing |
| **Database** | MongoDB | Document storage |
| **CORS** | django-cors-headers | Cross-origin requests |

---

## Common Commands

```bash
# Backend
cd backend
python manage.py runserver          # Start Django
python manage.py shell              # Python console
python manage.py migrate            # Run migrations (SQLite)

# Frontend
cd frontend
npm start                           # Start dev server
npm run build                       # Production build
npm test                            # Run tests

# MongoDB
mongosh                             # Connect to MongoDB
show dbs                            # List databases
use healthdesk_dev                  # Switch database
db.users.find()                     # View all users
db.users.deleteMany({})             # Delete all users
```

---

## Next Steps

1. ✅ Get backend & frontend running
2. ✅ Test registration with a new email
3. 📊 [Coming] Doctor appointments (Phase 2)
4. 📋 [Coming] Medical records (Phase 2)
5. 🩸 [Coming] Blood requests (Phase 3)

---

**Need help?** Check the backend logs or browser console (F12) for detailed error messages.
