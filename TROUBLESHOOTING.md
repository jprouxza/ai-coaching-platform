# 🔧 Troubleshooting Guide

Common issues and how to fix them.

## Server Issues

### Server won't start
**Error**: `Address already in use`
**Solution**: 
```bash
# Find process using port 3000
netstat -ano | findstr :3000
# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
# Restart server
python app.py
```

### Import errors
**Error**: `ModuleNotFoundError: No module named 'flask'`
**Solution**:
```bash
pip install -r requirements.txt
```

### Database errors
**Error**: `sqlite3.OperationalError: no such table`
**Solution**:
```bash
# Delete old database
del data\checkins.db
# Restart server (will recreate database)
python app.py
```

## AWS Bedrock Issues

### Access Denied
**Error**: `AccessDeniedException: User is not authorized`
**Solution**:
1. Check EC2 IAM role has Bedrock permissions
2. Verify you're in a supported region (us-east-1 recommended)
3. Ensure Bedrock model access is enabled in AWS console

### Model Not Found
**Error**: `ValidationException: Invocation of model ID ... isn't supported`
**Solution**:
Update `agent.py` and agent files to use correct model ID:
```python
model_id = 'us.anthropic.claude-3-5-sonnet-20241022-v2:0'
```

### Throttling
**Error**: `ThrottlingException: Rate exceeded`
**Solution**:
- Wait a few seconds between requests
- Request quota increase in AWS console
- Consider using a different model tier

### Slow Responses
**Issue**: AI taking 30+ seconds
**Solution**:
- Normal for first request (cold start)
- Subsequent requests should be faster
- Check internet connection
- Consider using faster model (Haiku instead of Sonnet)

## UI Issues

### Page not loading
**Issue**: Blank page or 404 error
**Solution**:
1. Check server is running: `http://localhost:3000`
2. Clear browser cache
3. Check browser console for errors (F12)
4. Verify `templates/` and `static/` directories exist

### Charts not displaying
**Issue**: Progress charts show blank
**Solution**:
1. Check Chart.js is loading (view page source)
2. Ensure client has check-in data
3. Check browser console for JavaScript errors
4. Try different browser

### Forms not submitting
**Issue**: Click submit, nothing happens
**Solution**:
1. Check browser console for errors
2. Verify all required fields are filled
3. Check network tab for failed requests
4. Restart server

## Data Issues

### Clients not appearing
**Issue**: Added client but don't see them
**Solution**:
1. Refresh the page
2. Check browser console for errors
3. Verify database file exists: `data/checkins.db`
4. Check server logs for errors

### Check-in analysis not generating
**Issue**: Submitted check-in but no AI analysis
**Solution**:
1. Check server logs for Bedrock errors
2. Verify IAM permissions
3. Check internet connectivity
4. Try again (may be temporary throttling)

### Meal plan generation fails
**Issue**: "Failed to generate meal plan" error
**Solution**:
1. Ensure client has complete profile (age, gender, height, weight)
2. Check macros were calculated first
3. Verify Bedrock access
4. Check server logs for detailed error

## Performance Issues

### Slow database queries
**Issue**: App feels sluggish
**Solution**:
```bash
# Rebuild database with proper indexes
python demo_data.py
```

### High memory usage
**Issue**: Server using too much RAM
**Solution**:
1. Restart server periodically
2. Limit check-in history queries
3. Consider upgrading EC2 instance

### AI requests timing out
**Issue**: Requests fail after long wait
**Solution**:
1. Check internet connection
2. Verify Bedrock service status
3. Try shorter prompts
4. Reduce context size

## Common Mistakes

### Forgot to select client
**Issue**: "Please select a client" error
**Solution**: Select client from dropdown before submitting

### Missing required fields
**Issue**: Form won't submit
**Solution**: Fill in all fields marked with * (required)

### Wrong date format
**Issue**: Date not saving correctly
**Solution**: Use date picker or format as YYYY-MM-DD

### Duplicate clients
**Issue**: Same client appears multiple times
**Solution**: Delete duplicates from database or use unique emails

## Debug Mode

### Enable detailed logging
Add to `app.py`:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Check database contents
```bash
# Install SQLite browser
# Or use Python
python
>>> import sqlite3
>>> conn = sqlite3.connect('data/checkins.db')
>>> cursor = conn.cursor()
>>> cursor.execute('SELECT * FROM clients').fetchall()
```

### Test AI agents directly
```python
from agents.nutrition_agent import calculate_macros

client_data = {
    'age': 30,
    'gender': 'male',
    'weight': 180,
    'height': 72,
    'activity_level': 'moderate',
    'goal': 'fat loss'
}

result = calculate_macros(client_data)
print(result)
```

## Getting Help

### Check logs
1. **Server logs**: Terminal where you ran `python app.py`
2. **Browser console**: F12 → Console tab
3. **Network tab**: F12 → Network tab (see failed requests)

### Collect information
When reporting issues, include:
- Error message (exact text)
- Server logs
- Browser console errors
- Steps to reproduce
- Python version: `python --version`
- Package versions: `pip list`

### Reset everything
If all else fails:
```bash
# Stop server (Ctrl+C)
# Delete database
del data\checkins.db
# Reinstall packages
pip install -r requirements.txt --force-reinstall
# Recreate demo data
python demo_data.py
# Restart server
python app.py
```

## Prevention Tips

### Regular maintenance
1. Restart server daily
2. Backup database weekly: `copy data\checkins.db data\checkins_backup.db`
3. Monitor disk space
4. Check AWS costs

### Best practices
1. Test new features with demo data first
2. Keep backups before major changes
3. Document custom modifications
4. Update packages periodically: `pip install --upgrade -r requirements.txt`

### Monitoring
Watch for:
- Slow AI responses (may indicate throttling)
- Database growing too large (>100MB)
- High AWS costs (check Bedrock usage)
- Server crashes (check logs)

## Still Having Issues?

1. Check README.md for setup instructions
2. Review QUICKSTART.md for proper usage
3. Try demo_data.py to verify system works
4. Check AWS Bedrock console for service issues
5. Verify EC2 instance has internet access

## Quick Fixes Checklist

- [ ] Server is running
- [ ] Database file exists
- [ ] IAM role has Bedrock permissions
- [ ] Internet connection working
- [ ] Browser cache cleared
- [ ] All required fields filled
- [ ] Client selected in dropdown
- [ ] Correct date format used
- [ ] No JavaScript errors in console
- [ ] Bedrock service available in region

Most issues can be resolved by restarting the server and refreshing the browser! 🔄
