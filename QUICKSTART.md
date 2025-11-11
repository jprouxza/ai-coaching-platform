# 🚀 Quick Start Guide

Get your AI coaching platform running in 5 minutes!

## Step 1: Start the Server

```bash
cd checkin-agent-py
python app.py
```

You should see:
```
🚀 Check-in Analysis Agent running on http://localhost:3000
📊 Using AWS Bedrock for AI analysis
```

## Step 2: Add Your First Client

1. Open `http://localhost:3000` in your browser
2. Click "New Client" tab
3. Fill in the form:
   - **Name**: John Doe
   - **Email**: john@example.com
   - **Goal**: Fat loss - target 180 lbs
   - **Age**: 35
   - **Gender**: Male
   - **Height**: 72 inches
   - **Target Weight**: 180 lbs
   - **Activity Level**: Moderate
   - **Dietary Restrictions**: None
4. Click "Add Client"

## Step 3: Submit a Check-in

1. Click "Check-in" tab
2. Select "John Doe" from dropdown
3. Fill in metrics:
   - **Date**: Today's date
   - **Weight**: 195 lbs
   - **Energy Level**: 7
   - **Sleep Quality**: 6
   - **Adherence**: 85%
   - **Hunger Levels**: 6
   - **Notes**: "Felt good this week. Had one cheat meal on Saturday."
4. Click "Analyze Check-in"
5. Wait for AI analysis (10-15 seconds)

## Step 4: Generate a Meal Plan

1. Click "Nutrition" tab
2. Select "John Doe"
3. Click "Calculate Macros"
4. Review the macro targets
5. Click "Generate 7-Day Meal Plan"
6. Wait for AI to create the plan (20-30 seconds)
7. Review meals, shopping list, and prep tips

## Step 5: Create a Workout Plan

1. Click "Workouts" tab
2. Select "John Doe"
3. Configure:
   - **Training Days**: 4
   - **Equipment**: Full Gym Access
   - **Duration**: 4 weeks
4. Click "Generate Workout Plan"
5. Wait for AI to create the program (20-30 seconds)
6. Review the complete workout program

## Step 6: Send a Message

1. Click "Messages" tab
2. Select "John Doe"
3. Click "AI Draft Message" to generate a motivational message
4. Edit if needed
5. Click "Send Message"

## 🎉 You're All Set!

You now have:
- ✅ A client in the system
- ✅ Their first check-in with AI analysis
- ✅ A personalized meal plan
- ✅ A complete workout program
- ✅ Communication history

## Next Steps

### Add More Clients
Repeat the process for each of your clients

### Track Progress
- Submit weekly check-ins
- View progress charts
- Download reports

### Automate Your Workflow
- Use AI message generation for quick responses
- Generate meal plans when clients need adjustments
- Update workout programs every 4-6 weeks

## Tips for Success

1. **Consistent Check-ins**: Have clients submit weekly check-ins for best AI analysis
2. **Detailed Notes**: More context = better AI recommendations
3. **Review AI Output**: Always review and personalize AI-generated content
4. **Track Trends**: Use progress charts to identify patterns
5. **Stay Engaged**: Use messaging to maintain accountability

## Troubleshooting

### "Error: Bedrock access denied"
- Check your EC2 IAM role has Bedrock permissions
- Verify you're in a region with Bedrock access (us-east-1 recommended)

### "AI taking too long"
- First request may take 20-30 seconds
- Subsequent requests are faster
- Check your internet connection

### "Database error"
- Ensure `data/` directory exists
- Check file permissions

## Need Help?

The platform is designed to be intuitive, but if you get stuck:
1. Check the main README.md for detailed documentation
2. Review error messages in the browser console
3. Check the terminal for server logs

Happy coaching! 🏋️
