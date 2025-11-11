# 🎯 Habit Tracking System - Complete Guide

## Overview
The Habit Tracking system helps clients build consistency with daily habits through visual feedback, streak tracking, and easy logging.

## Features

### ✅ Habit Types

#### 1. Boolean Habits (Yes/No)
- Simple checkbox completion
- Perfect for habits like:
  - Drink 8 glasses of water
  - Take vitamins
  - Meditate for 10 minutes
  - Go to bed before 11 PM

#### 2. Numeric Habits (Quantifiable)
- Track specific values
- Perfect for habits like:
  - Walk 10,000 steps
  - Eat 5 servings of vegetables
  - Sleep 8 hours
  - Drink 100oz of water

### 🔥 Streak Tracking
- Automatic streak calculation
- Visual streak display with fire emoji
- Motivates consistency
- Resets when a day is missed

### 📅 Visual Calendar
- Last 7 days at a glance
- Color-coded completion status:
  - ✅ Green: Completed
  - ⬜ Gray: Missed
  - 🔵 Blue border: Today

### 📊 Habit History
- View all habits with their streaks
- See completion patterns
- Track progress over time

## How to Use

### Adding a New Habit

1. Navigate to the **Habits** section in the client portal
2. Click **"➕ Add New Habit"**
3. Fill in the form:
   - **Habit Name**: Descriptive name (e.g., "Drink 8 glasses of water")
   - **Type**: Choose Boolean (Yes/No) or Numeric (Number)
   - **Frequency**: Daily or Weekly
   - **Target** (for numeric): Set your goal value and unit

4. Click **"Save Habit"**

### Logging Habits

#### Boolean Habits
- Simply click the checkbox next to the habit
- ✓ appears when completed
- Click again to uncheck if needed

#### Numeric Habits
- Enter the value in the input field
- Specify the unit (steps, glasses, hours, etc.)
- Value is saved automatically

### Viewing Progress

The **Habit History** section shows:
- Current streak for each habit
- Last 7 days calendar view
- Completion percentage
- Long-term trends

### Deleting Habits

- Click the **×** button next to any habit
- Confirm deletion
- Note: Your history is preserved even after deletion

## UI Components

### Today's Habits Card
```
┌─────────────────────────────────────────┐
│ Today's Habits                          │
│ Monday, November 11, 2025               │
├─────────────────────────────────────────┤
│ ☐ Drink 8 glasses of water              │
│   daily                          🔥 0 day│
│                                          │
│ Walk 10,000 steps                       │
│ Target: 10,000 steps                    │
│ [____] steps                            │
│                                          │
│ [➕ Add New Habit]                      │
└─────────────────────────────────────────┘
```

### Habit History Card
```
┌─────────────────────────────────────────┐
│ Habit History & Streaks                 │
├─────────────────────────────────────────┤
│ Drink 8 glasses of water                │
│ Daily completion                    7   │
│                                 day streak│
│ [M][T][W][T][F][S][S]                   │
│ ✅ ✅ ✅ ✅ ✅ ✅ ✅                    │
│                                          │
│ Walk 10,000 steps                       │
│ Target: 10,000 steps                3   │
│                                 day streak│
│ [M][T][W][T][F][S][S]                   │
│ ✅ ✅ ⬜ ✅ ✅ ✅ ⬜                    │
└─────────────────────────────────────────┘
```

## API Endpoints

### Get All Habits
```http
GET /api/client/habits
```

**Response:**
```json
[
  {
    "id": 1,
    "client_id": 1,
    "habit_name": "Drink 8 glasses of water",
    "habit_type": "boolean",
    "frequency": "daily",
    "active": 1,
    "created_at": "2025-11-11 10:00:00"
  },
  {
    "id": 2,
    "client_id": 1,
    "habit_name": "Walk 10,000 steps",
    "habit_type": "numeric",
    "target_value": 10000,
    "target_unit": "steps",
    "frequency": "daily",
    "active": 1,
    "created_at": "2025-11-11 10:05:00"
  }
]
```

### Create a Habit
```http
POST /api/client/habits
Content-Type: application/json

{
  "habit_name": "Drink 8 glasses of water",
  "habit_type": "boolean",
  "frequency": "daily"
}
```

**For numeric habits:**
```json
{
  "habit_name": "Walk 10,000 steps",
  "habit_type": "numeric",
  "target_value": 10000,
  "target_unit": "steps",
  "frequency": "daily"
}
```

### Log a Habit
```http
POST /api/client/habit-logs
Content-Type: application/json

{
  "habit_id": 1,
  "log_date": "2025-11-11",
  "completed": 1
}
```

**For numeric habits:**
```json
{
  "habit_id": 2,
  "log_date": "2025-11-11",
  "completed": 1,
  "value": 8500
}
```

### Get Habit Logs
```http
GET /api/client/habit-logs?start_date=2025-10-12&end_date=2025-11-11
```

**Response:**
```json
[
  {
    "id": 1,
    "habit_id": 1,
    "client_id": 1,
    "log_date": "2025-11-11",
    "completed": 1,
    "value": null,
    "notes": "",
    "created_at": "2025-11-11 14:30:00"
  },
  {
    "id": 2,
    "habit_id": 2,
    "client_id": 1,
    "log_date": "2025-11-11",
    "completed": 1,
    "value": 8500,
    "notes": "",
    "created_at": "2025-11-11 14:35:00"
  }
]
```

### Delete a Habit
```http
DELETE /api/client/habits/{habit_id}
```

## Database Schema

### habits table
```sql
CREATE TABLE habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    habit_name TEXT NOT NULL,
    habit_type TEXT DEFAULT 'boolean',  -- 'boolean' or 'numeric'
    target_value REAL,                  -- For numeric habits
    target_unit TEXT,                   -- e.g., 'steps', 'glasses', 'hours'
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

## Styling

### CSS Classes

- `.habit-item` - Container for each habit
- `.habit-checkbox` - Checkbox for boolean habits
- `.habit-checkbox.completed` - Completed state (green background)
- `.habit-info` - Habit name and details
- `.habit-streak` - Streak display (gradient background)
- `.habit-numeric-input` - Input field for numeric values
- `.habit-calendar` - 7-day calendar grid
- `.calendar-day` - Individual day in calendar
- `.calendar-day.completed` - Completed day (green)
- `.calendar-day.missed` - Missed day (gray)
- `.calendar-day.today` - Today (blue border)

### Color Scheme

- **Success/Completed**: `#10b981` (green)
- **Primary**: `#2563eb` (blue)
- **Streak Gradient**: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- **Gray Tones**: `#f9fafb` to `#111827`

## Best Practices

### For Clients

1. **Start Small**: Begin with 2-3 habits
2. **Be Specific**: "Drink 8 glasses of water" vs "Drink more water"
3. **Track Daily**: Log habits at the same time each day
4. **Celebrate Streaks**: Acknowledge your consistency
5. **Don't Give Up**: Missing a day doesn't mean failure

### For Coaches

1. **Recommend Keystone Habits**: Focus on habits that trigger other positive behaviors
2. **Set Realistic Targets**: Start with achievable goals
3. **Review Progress**: Check habit completion during check-ins
4. **Adjust as Needed**: Modify targets based on client feedback
5. **Celebrate Wins**: Acknowledge streaks and consistency

## Mobile Optimization

The habit tracking UI is fully responsive:
- Touch-friendly checkboxes (32px minimum)
- Large input fields for numeric values
- Swipe-friendly calendar view
- Optimized for portrait and landscape modes

## Future Enhancements

Potential features for future versions:
- [ ] Habit reminders/notifications
- [ ] Weekly habit summaries
- [ ] Habit completion graphs
- [ ] Social accountability features
- [ ] Habit templates library
- [ ] Integration with wearables
- [ ] Habit stacking suggestions
- [ ] Reward system for streaks

## Testing

To test the habit tracking system:

1. Login to client portal: http://localhost:3000/client/login
2. Use credentials: `john@example.com` / `password123`
3. Navigate to "Habits" section
4. Add a boolean habit
5. Add a numeric habit
6. Log both habits for today
7. Check the habit history to see streaks
8. Try deleting a habit

## Troubleshooting

### Habits not saving
- Check browser console for errors
- Verify session is active
- Ensure all required fields are filled

### Streaks not calculating
- Verify logs are being created with correct dates
- Check that `completed` field is set to 1
- Ensure dates are in YYYY-MM-DD format

### Calendar not displaying
- Check that habit logs exist for the date range
- Verify CSS is loaded correctly
- Inspect browser console for JavaScript errors

## Support

For issues or questions:
1. Check the browser console for errors
2. Review the API response in Network tab
3. Verify database has correct data
4. Check server logs for backend errors

---

**Built with ❤️ for consistent habit formation and client success!**
