# HealthDesk Quick Troubleshooting 🔧

## 🎯 Quick Check - Is Everything Running?

```bash
# Terminal 1: Check Django
curl http://localhost:8000/api/v1/auth/profile/

# Terminal 2: Check Frontend
open http://localhost:4200/register
```

✅ If you see an HTML page → Frontend is working  
✅ If you get an error response → Backend is working  

---

## ❌ Common Issues & Solutions

### Issue 1: "Cannot Connect to MongoDB"
**Error:** `Connection refused: localhost:27017`

**Solutions:**
```bash
# Check if MongoDB is installed
mongosh --version

# Start MongoDB (Windows)
mongod

# OR if using MongoDB service
# Services > MongoDB Server > Right-click > Start
```

---

### Issue 2: "Module Not Found" (Python)
**Error:** `ModuleNotFoundError: No module named 'django'`

**Solution:**
```bash
cd backend
venv\Scripts\Activate.bat
pip install -r requirements.txt
```

---

### Issue 3: "Port 8000 Already in Use"
**Error:** `Address already in use: 127.0.0.1:8000`

**Solution:**
```bash
# Find process using port 8000
netstat -ano | findstr :8000

# Kill the process (replace PID with the number)
taskkill /PID <PID> /F

# OR use different port
python manage.py runserver 8001
# Then update frontend: change `8000` to `8001` in environment.ts
```

---

### Issue 4: "Port 4200 Already in Use"
**Error:** `Port 4200 is already in use`

**Solution:**
```bash
cd frontend
npm start -- --port 4201
# Then access at http://localhost:4201
```

---

### Issue 5: "npm: command not found"
**Error:** `npm: command not found` or `npm is not recognized`

**Solution:**
```bash
# Install Node.js from https://nodejs.org/
# Download LTS version
# Run installer and follow steps
# Restart terminal and try again
node --version
npm --version
```

---

### Issue 6: "CORS Error" in Frontend
**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
Make sure Django is running with correct CORS settings in `backend/healthdesk/settings.py`:
```python
CORS_ALLOWED_ORIGINS = ['http://localhost:4200', 'http://127.0.0.1:4200']
CORS_ALLOW_CREDENTIALS = True
```

---

### Issue 7: "Email Already Exists"
**Error:** `An account with this email address already exists`

**Solution:**
```bash
# Option 1: Use different email
# Sign up with new_email@example.com

# Option 2: Delete existing user from MongoDB
mongosh
use healthdesk_dev
db.users.deleteOne({email: "old@example.com"})
exit
```

---

### Issue 8: "Password Too Weak"
**Error:** `This password is too common` or `Password validation failed`

**Solution:**
Use a stronger password with:
- At least 8 characters
- Mix of upper & lower case
- Numbers and symbols
- Example: `Test@Password123`

---

### Issue 9: Registration Form Stuck on "Creating account..."
**Problem:** Form won't submit or stays loading forever

**Debugging:**
1. Open browser console: `F12 → Console`
2. Look for error messages
3. Check if Django is running: `http://localhost:8000`
4. Check network tab for failed requests

---

### Issue 10: "Cannot find module '@angular/...'"
**Error:** `Cannot find module '@angular/common' or missing package.json scripts`

**Solution:**
```bash
cd frontend
npm install
npm start
```

---

## 🧪 Test Registration Step by Step

### Step 1: Verify Backend
```bash
# Should return error (no token) but server responds
curl http://localhost:8000/api/v1/auth/profile/
```

### Step 2: Verify Frontend
```
Visit: http://localhost:4200/register
Should show: Registration form
```

### Step 3: Test Registration via API
```bash
curl -X POST http://localhost:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test1@example.com",
    "first_name": "Test",
    "last_name": "User",
    "password": "Test@Pass123",
    "password2": "Test@Pass123",
    "phone": "+91 9876543210",
    "blood_group": "O+",
    "role": "PATIENT"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Account created successfully. Welcome to HealthDesk!",
  "data": {
    "user": { ... },
    "tokens": { "access": "...", "refresh": "..." }
  }
}
```

### Step 4: Test via Frontend
1. Go to http://localhost:4200/register
2. Fill form with test data
3. Click "Create Account"
4. Should redirect to dashboard

---

## 📊 Checking Logs

### Django Logs
Look at the terminal running `python manage.py runserver`

### Frontend Logs
Open browser: `F12 → Console` tab

### MongoDB Logs
Check if `mongod` terminal shows any errors

---

## 🔄 Complete Reset

If everything is broken, start fresh:

```bash
# Stop all servers (Ctrl+C in each terminal)

# Delete virtual environment
rmdir /s backend\venv

# Delete node_modules
rmdir /s frontend\node_modules

# Delete MongoDB data (WARNING: loses all user data)
# Windows: Delete C:\Users\<YourUser>\mongodb\data\db folder

# Then run QUICKSTART.bat again
```

---

## 📞 Still Having Issues?

### Quick Checklist
- [ ] MongoDB is running (`mongosh` connects)
- [ ] Python 3.8+ installed (`python --version`)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] Django started without errors
- [ ] Angular started without errors
- [ ] Can access http://localhost:4200
- [ ] Can reach http://localhost:8000

### Get More Details
1. **Frontend errors:** Open browser F12 > Console
2. **Backend errors:** Read terminal running Django
3. **Network errors:** Open browser F12 > Network tab
4. **MongoDB errors:** Check mongod terminal

---

## 🎓 Next Steps

✅ Registration working?
- Try logging in with the account you created
- Go to dashboard
- Update your profile

📚 Learn more:
- Check `SETUP_GUIDE.md` for full documentation
- See `README.md` for project overview
