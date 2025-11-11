# 🎯 Client Portal - Complete Guide

## Overview

The Client Portal is a separate interface where your clients can:
- ✅ Submit their own check-ins
- 📊 View their progress dashboard
- 🥗 Access their meal plans
- 💪 View their workout programs
- 📈 Track their progress with charts
- 💬 Message their coach

## Access

**Client Portal URL:** `http://localhost:3000/client/login`
**Coach Dashboard:** `http://localhost:3000/`

## Creating Client Accounts

### Method 1: Using the Script (Recommended)

```bash
python create_client_accounts.py
```

This creates accounts for all existing clients with:
- Email: `firstname.lastname@example.com`
- Password: `welcome123`

### Method 2: Using the API

```bash
curl -X POST http://localhost:3000/api/admin/create-client-account \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 1,
    "email": "client@example.com",
    "password": "welcome123"
  }'
```

### Method 3: Manually in Python

```python
from auth import create_user

# Create account for client ID 1
user_id = create_user(
    email="client@example.com",
    password="welcome123",
    role="client",
    client_id=1
)
```

## Demo Accounts

After running `create_client_accounts.py`, you'll have:

1. **Sarah Johnson**
   - Email: `sarah.johnson@example.com`
   - Password: `welcome123`

2. **Mike Chen**
   - Email: `mike.chen@example.com`
   - Password: `welcome123`

3. **Emily Rodriguez**
   - Email: `emily.rodriguez@example.com`
   - Password: `welcome123`

## Features

### 1. Dashboard
- Current weight display
- Goal tracking
- Total check-ins count
- Weekly streak counter
- Recent check-ins list
- Latest coach feedback

### 2. Submit Check-in
- Date selection
- Weight tracking
- Energy level (1-10 slider)
- Sleep quality (1-10 slider)
- Adherence percentage (0-100% slider)
- Hunger levels (1-10 slider)
- Notes/feedback text area
- **AI Analysis** - Instant feedback from coach AI

### 3. Meal Plans
- View all assigned meal plans
- Macro breakdown (calories, protein, carbs, fats)
- Full meal details
- Shopping lists
- Prep tips

### 4. Workout Programs
- View all assigned workout plans
- Exercise details
- Sets, reps, and rest periods
- Form cues and notes
- Progression strategy

### 5. Progress Tracking
- Interactive weight chart
- Historical data visualization
- Trend analysis

### 6. Messaging
- Direct communication with coach
- Message history
- Real-time updates

## User Experience

### Client Flow:
1. **Login** → Client portal login page
2. **Dashboard** → See overview and recent activity
3. **Submit Check-in** → Fill form and get AI analysis
4. **View Plans** → Access meal and workout plans
5. **Track Progress** → See charts and trends
6. **Message Coach** → Ask questions or share updates

### Coach Flow:
1. **Create Client** → Add client in coach dashboard
2. **Create Account** → Run script or use API
3. **Share Credentials** → Send email/password to client
4. **Generate Plans** → Create meal/workout plans
5. **Monitor** → View client check-ins and messages

## Security

### Current Implementation:
- Password hashing (SHA-256)
- Session-based authentication
- Role-based access control (coach vs client)
- Protected routes with decorators

### Production Recommendations:
1. **Use HTTPS** - SSL/TLS encryption
2. **Strong Passwords** - Enforce password requirements
3. **Password Reset** - Email-based reset flow
4. **2FA** - Two-factor authentication
5. **Rate Limiting** - Prevent brute force attacks
6. **Session Timeout** - Auto-logout after inactivity

## Customization

### Branding
Edit `templates/client_portal.html` and `static/portal.css` to:
- Change colors
- Add your logo
- Customize layout
- Add custom sections

### Features
Add new sections by:
1. Adding nav item in HTML
2. Creating section div
3. Adding route in `app.py`
4. Adding JavaScript function in `portal.js`

## API Endpoints

### Authentication
- `POST /client/login` - Client login
- `GET /client/logout` - Logout
- `GET /client/portal` - Portal page (requires auth)

### Client Data
- `GET /api/client/dashboard` - Dashboard stats
- `POST /api/client/submit-checkin` - Submit check-in
- `GET /api/client/meal-plans` - Get meal plans
- `GET /api/client/workout-plans` - Get workout plans
- `GET /api/client/progress` - Get progress data
- `GET /api/client/messages` - Get messages
- `POST /api/client/messages` - Send message

### Admin
- `POST /api/admin/create-client-account` - Create client account

## Database Schema

### users table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'client',
    client_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    FOREIGN KEY (client_id) REFERENCES clients(id)
);
```

## Troubleshooting

### "Invalid email or password"
- Check email is correct
- Default password is `welcome123`
- Run `create_client_accounts.py` again

### "Database is locked"
- Stop the server before running scripts
- Or use the API endpoint instead

### Client can't see their data
- Verify `client_id` is set correctly in users table
- Check client has check-ins/plans assigned

### Session expires
- Increase session timeout in Flask config
- Implement "remember me" functionality

## Future Enhancements

- [ ] Password reset via email
- [ ] Profile editing
- [ ] Progress photo uploads
- [ ] Habit tracking
- [ ] Meal logging
- [ ] Workout completion tracking
- [ ] Push notifications
- [ ] Mobile app
- [ ] Social features (community, challenges)

## Support

Clients can:
1. Message their coach through the portal
2. Email support
3. View help documentation

Coaches can:
1. Monitor client activity
2. Respond to messages
3. Update plans as needed

---

**The client portal transforms your coaching business by:**
- ⏰ Saving time on data collection
- 📈 Improving client engagement
- 💪 Enabling self-service
- 🎯 Scaling your business
- ✨ Providing professional experience

Your clients now have a premium app experience! 🚀
