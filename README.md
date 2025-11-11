# 🏋️ AI Personal Training Coach Platform

Complete AI-powered coaching platform for online personal trainers. Manage clients, analyze check-ins, generate meal plans, create workout programs, and communicate with clients - all powered by AWS Bedrock AI.

## ✨ Features

### 📊 Check-in Analysis
- Track weight, measurements, energy, sleep, adherence, hunger levels
- AI-powered analysis comparing current vs historical data
- Trend identification and progress tracking
- Automated recommendations and concern flagging
- Progress visualization with charts

### 🥗 Nutrition Planning
- **Macro Calculator**: AI calculates personalized calorie and macro targets based on:
  - Age, gender, height, weight
  - Activity level and goals
  - Target weight
- **Meal Plan Generator**: Creates 7-day meal plans with:
  - Specific meals for breakfast, lunch, dinner, and snacks
  - Portion sizes and calorie/macro breakdowns
  - Shopping lists
  - Prep tips
  - Dietary restriction support (vegetarian, gluten-free, etc.)

### 💪 Workout Programming
- AI-generated workout plans (2-12 weeks)
- Customized based on:
  - Training frequency (days per week)
  - Available equipment (full gym, dumbbells, bodyweight, home gym)
  - Client goals and fitness level
- Includes sets, reps, rest periods, and form cues
- Progressive overload built in

### 💬 Client Communication
- Message thread for each client
- **AI Message Assistant**: Generate personalized messages for:
  - Check-in reminders
  - Progress celebrations
  - Motivation and support
  - General responses
- Quick action buttons for common messages

### 📈 Progress Tracking
- Visual charts showing weight trends over time
- Historical data comparison
- Downloadable progress reports

### 📸 Progress Photos (Coming Soon)
- Upload and track progress photos
- Side-by-side comparisons

### ⏰ Automated Reminders (Coming Soon)
- Schedule check-in reminders
- Automated follow-ups

## 🚀 Setup

### Prerequisites
- Python 3.8+
- AWS EC2 instance with IAM role for Bedrock access
- Bedrock model access (Claude 3.5 Sonnet)

### Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Ensure your EC2 IAM role has Bedrock permissions:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": "*"
    }
  ]
}
```

3. Start the server:
```bash
python app.py
```

4. Access the app:
- Local: `http://localhost:3000`
- Network: `http://YOUR_EC2_IP:3000`

## 📖 Usage Guide

### 1. Add Clients
- Go to "New Client" tab
- Fill in client details (name, email, goal, stats, dietary restrictions)
- Click "Add Client"

### 2. Submit Check-ins
- Go to "Check-in" tab
- Select client and enter metrics
- AI automatically analyzes and provides recommendations

### 3. Generate Nutrition Plans
- Go to "Nutrition" tab
- Select client
- Click "Calculate Macros" to get personalized targets
- Click "Generate 7-Day Meal Plan" for complete meal planning

### 4. Create Workout Programs
- Go to "Workouts" tab
- Select client and configure parameters
- Click "Generate Workout Plan"
- AI creates a complete periodized program

### 5. Communicate with Clients
- Go to "Messages" tab
- Select client to view message history
- Type messages or use AI to draft responses
- Use quick actions for common messages

### 6. Track Progress
- Click on any client in "Clients" tab
- View check-in history
- Click "View Progress Charts" for visualizations
- Download reports for client sharing

## 🏗️ Architecture

```
checkin-agent-py/
├── agents/              # AI agent modules
│   ├── nutrition_agent.py   # Macro calc & meal planning
│   ├── workout_agent.py     # Workout programming
│   └── messaging_agent.py   # Message generation
├── utils/               # Utility functions
│   ├── report_generator.py  # PDF report creation
│   └── photo_handler.py     # Progress photo management
├── templates/           # HTML templates
├── static/              # JavaScript & CSS
├── data/                # SQLite database & photos
├── reports/             # Generated reports
├── app.py              # Main Flask application
├── agent.py            # Check-in analysis agent
└── database.py         # Database operations
```

## 🤖 AI Agents

### Check-in Analysis Agent
- Analyzes client progress and trends
- Provides actionable coaching recommendations
- Flags concerns requiring attention

### Nutrition Agent
- Calculates evidence-based macro targets
- Generates practical, sustainable meal plans
- Accounts for dietary restrictions and preferences

### Workout Agent
- Designs progressive training programs
- Provides exercise selection and programming
- Includes form cues and alternatives

### Messaging Agent
- Drafts personalized client communications
- Maintains supportive, motivating tone
- Handles common coaching scenarios

## 🔧 Configuration

Environment variables (optional):
```bash
AWS_REGION=us-east-1
MODEL_ID=us.anthropic.claude-3-5-sonnet-20241022-v2:0
PORT=3000
```

## 📊 Database Schema

- **clients**: Client profiles and stats
- **checkins**: Check-in data and AI analysis
- **meal_plans**: Generated nutrition plans
- **workout_plans**: Training programs
- **messages**: Client communications
- **reminders**: Scheduled notifications

## 🎯 Future Enhancements

- [ ] Mobile app
- [ ] Email/SMS notifications
- [ ] Payment processing
- [ ] Client portal
- [ ] Video exercise library
- [ ] Habit tracking
- [ ] Recipe database
- [ ] Integration with fitness trackers

## 📝 License

MIT License - feel free to use for your coaching business!

## 🤝 Support

Built for personal trainers who want to scale their coaching with AI assistance while maintaining the personal touch that makes great coaching.
