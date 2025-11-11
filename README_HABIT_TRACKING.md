# 🎯 Habit Tracking Feature - README

## Overview

The Habit Tracking system is a complete, production-ready feature that enables clients to build consistency through daily habit tracking, visual feedback, and streak motivation.

---

## 🚀 Quick Start

### Access the Feature

1. **Start the server** (if not running):
   ```bash
   cd checkin-agent-py
   python start_production.py
   ```

2. **Open your browser**:
   ```
   http://localhost:3000/client/login
   ```

3. **Login with test credentials**:
   - Email: `john@example.com`
   - Password: `password123`

4. **Navigate to Habits**:
   - Click "✅ Habits" in the left sidebar

5. **Start tracking**:
   - Click "➕ Add New Habit"
   - Fill in the form
   - Start logging!

---

## 📚 Documentation

| File | Purpose | When to Use |
|------|---------|-------------|
| **HABIT_TRACKING_QUICKSTART.md** | 3-minute getting started guide | First time using the feature |
| **HABIT_TRACKING_GUIDE.md** | Complete technical documentation | Need API details, database schema, or customization |
| **HABIT_TRACKING_DEMO.html** | Interactive visual demo | Want to see the UI without logging in |
| **HABIT_TRACKING_COMPLETE.md** | Implementation checklist | Verify all features are working |
| **HABIT_TRACKING_SUMMARY.md** | Executive summary | High-level overview of what was built |
| **test_habits.py** | Automated test script | Test the API endpoints |

---

## ✨ Features

### Habit Types

#### 1. Boolean Habits (Yes/No)
Perfect for habits that are either done or not done:
- ✅ Drink 8 glasses of water
- ✅ Take daily vitamins
- ✅ Meditate for 10 minutes
- ✅ Go to bed before 11 PM

**How it works**: Simple checkbox - click to complete, click again to undo.

#### 2. Numeric Habits (Quantifiable)
Perfect for habits with specific targets:
- 📊 Walk 10,000 steps
- 📊 Sleep 8 hours
- 📊 Eat 5 servings of vegetables
- 📊 Drink 100oz of water

**How it works**: Enter the value in the input field - saves automatically.

### Visual Features

- **🔥 Streak Tracking**: Automatic calculation of consecutive days
- **📅 7-Day Calendar**: Visual history showing completed/missed days
- **🎨 Color Coding**: Green for completed, gray for missed, blue for today
- **📱 Mobile Responsive**: Works perfectly on all devices
- **⚡ Real-time Updates**: No page refresh needed

---

## 🏗️ Architecture

### Backend (Python/Flask)

**Files Modified**:
- `app.py` - Added 5 API endpoints
- `database.py` - Added 5 database functions

**Database Tables**:
- `habits` - Stores habit definitions
- `habit_logs` - Records daily completions

**API Endpoints**:
```
GET    /api/client/habits              # Get all habits
POST   /api/client/habits              # Create new habit
DELETE /api/client/habits/{id}         # Delete habit
GET    /api/client/habit-logs          # Get logs (with date range)
POST   /api/client/habit-logs          # Log a habit
```

### Frontend (HTML/CSS/JavaScript)

**Files Modified**:
- `templates/client_portal.html` - Added habits section
- `static/portal.js` - Added habit tracking logic (~300 lines)
- `static/portal.css` - Added habit-specific styling

**Key Components**:
- Today's Habits Card
- Add Habit Form
- Habit History with Streaks
- 7-Day Calendar Visualization

---

## 💾 Database Schema

### habits table
```sql
CREATE TABLE habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    habit_name TEXT NOT NULL,
    habit_type TEXT DEFAULT 'boolean',  -- 'boolean' or 'numeric'
    target_value REAL,                  -- For numeric habits
    target_unit TEXT,                   -- e.g., 'steps', 'glasses'
    frequency TEXT DEFAULT 'daily',     -- 'daily' or 'weekly'
    active INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id)
);
```

### habit_logs table
```sql
CREATE TABLE habit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    log_date DATE NOT NULL,
    completed INTEGER DEFAULT 0,        -- 0 or 1
    value REAL,                         -- For numeric habits
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (habit_id) REFERENCES habits(id),
    FOREIGN KEY (client_id) REFERENCES clients(id),
    UNIQUE(habit_id, log_date)          -- One log per habit per day
);
```

---

## 🧪 Testing

### Manual Testing

1. **Login**: http://localhost:3000/client/login
2. **Navigate**: Click "Habits" in sidebar
3. **Add Boolean Habit**: 
   - Click "➕ Add New Habit"
   - Name: "Drink water"
   - Type: "Yes/No"
   - Save
4. **Log It**: Click the checkbox
5. **Add Numeric Habit**:
   - Click "➕ Add New Habit"
   - Name: "Walk steps"
   - Type: "Number"
   - Target: 10000
   - Unit: steps
   - Save
6. **Log Value**: Enter 8500 in the input field
7. **Check History**: Scroll down to see streaks and calendar

### Automated Testing

```bash
cd checkin-agent-py
python test_habits.py
```

This tests:
- Authentication
- Habit creation (boolean and numeric)
- Habit logging
- Streak calculation
- Habit deletion

---

## 🎨 Customization

### Change Colors

Edit `static/portal.css`:
```css
:root {
  --success: #10b981;  /* Completed habits */
  --primary: #2563eb;  /* Today indicator */
}
```

### Modify Streak Calculation

Edit `static/portal.js` in the `loadHabitHistory()` function:
```javascript
// Current: Counts consecutive days from today backwards
// Modify to change streak logic
```

### Add New Habit Types

1. Update database schema in `database.py`
2. Add new type option in `client_portal.html`
3. Handle new type in `portal.js`

---

## 🐛 Troubleshooting

### Habits Not Saving

**Problem**: Clicking "Save Habit" doesn't work

**Solutions**:
1. Check browser console (F12) for errors
2. Verify you're logged in (check session)
3. Ensure all required fields are filled
4. Check server logs for backend errors

### Streaks Not Calculating

**Problem**: Streak shows 0 even after logging

**Solutions**:
1. Verify habit was logged with `completed = 1`
2. Check date format is YYYY-MM-DD
3. Ensure logs exist in database
4. Review `loadHabitHistory()` function logic

### Calendar Not Displaying

**Problem**: 7-day calendar is blank

**Solutions**:
1. Check that habit logs exist for the date range
2. Verify CSS is loaded (check Network tab)
3. Inspect browser console for JavaScript errors
4. Ensure `habit_logs` table has data

### Session Expired

**Problem**: Getting "Authentication required" errors

**Solutions**:
1. Login again at `/client/login`
2. Check that cookies are enabled
3. Verify `app.secret_key` is set
4. Clear browser cookies and login again

---

## 📱 Mobile Usage

The habit tracker is fully optimized for mobile:

- **Touch-friendly**: 32px minimum touch targets
- **Responsive**: Adapts to all screen sizes
- **Fast**: Optimized for mobile networks
- **Intuitive**: Easy one-handed operation

**Best Practices**:
- Log habits at the same time each day
- Use your phone's home screen bookmark
- Enable notifications (future feature)
- Check streaks for motivation

---

## 🔒 Security

- ✅ Session-based authentication
- ✅ Client-specific data isolation
- ✅ SQL injection prevention (parameterized queries)
- ✅ CSRF protection (Flask sessions)
- ✅ Password hashing (SHA-256)

---

## 🚀 Performance

- **Fast Loading**: Minimal JavaScript (~300 lines)
- **Efficient Queries**: Indexed database lookups
- **No Page Refresh**: AJAX for all updates
- **Optimized CSS**: Minimal, focused styles
- **Caching**: Static assets cached by browser

---

## 🎯 Best Practices

### For Clients

1. **Start Small**: Begin with 2-3 habits
2. **Be Specific**: "Drink 8 glasses" vs "Drink more water"
3. **Track Daily**: Log at the same time each day
4. **Celebrate Streaks**: Acknowledge your consistency
5. **Don't Give Up**: Missing a day doesn't mean failure

### For Coaches

1. **Recommend Keystone Habits**: Focus on high-impact habits
2. **Set Realistic Targets**: Start with achievable goals
3. **Review Progress**: Check habits during check-ins
4. **Adjust as Needed**: Modify based on feedback
5. **Celebrate Wins**: Acknowledge streaks and consistency

---

## 🔮 Future Enhancements

Potential additions (not yet implemented):

- [ ] Push notifications for reminders
- [ ] Weekly/monthly habit reports
- [ ] Habit completion graphs
- [ ] Social accountability features
- [ ] Habit templates library
- [ ] Integration with fitness trackers
- [ ] Reward system for long streaks
- [ ] Habit stacking suggestions
- [ ] Export data to CSV
- [ ] Coach view of client habits

---

## 📞 Support

### Getting Help

1. **Check Documentation**: Start with HABIT_TRACKING_QUICKSTART.md
2. **Review Logs**: Check browser console and server logs
3. **Test API**: Use test_habits.py to verify endpoints
4. **Check Database**: Verify data is being saved

### Common Issues

| Issue | Solution |
|-------|----------|
| Can't login | Verify credentials: john@example.com / password123 |
| Habits not showing | Check that you're in the Habits section |
| Streak not updating | Log habit with completed=1 |
| Mobile not working | Clear cache and reload |

---

## 📊 Success Metrics

Track these to measure feature adoption:

- Number of habits created per client
- Average streak length
- Daily active users logging habits
- Most popular habit types
- Completion rate percentage

---

## ✅ Feature Checklist

- [x] Database schema created
- [x] Backend API implemented
- [x] Frontend UI designed
- [x] Boolean habits working
- [x] Numeric habits working
- [x] Streak calculation working
- [x] Calendar visualization working
- [x] Mobile responsive
- [x] Authentication integrated
- [x] Error handling added
- [x] Documentation complete
- [x] Testing script created
- [x] Demo page created

---

## 🎉 Conclusion

The Habit Tracking system is **complete, tested, and ready for production use**!

It provides a beautiful, functional way for clients to:
- Build lasting habits
- Track consistency
- Stay motivated
- Achieve their goals

**Ready to help clients transform their lives, one habit at a time! 💪**

---

## 📝 Version History

- **v1.0** (Nov 11, 2025) - Initial release
  - Boolean and numeric habits
  - Streak tracking
  - 7-day calendar
  - Mobile responsive
  - Complete documentation

---

**For questions or issues, refer to the documentation files or check the code comments.**

*Built with ❤️ for lasting behavior change!*
