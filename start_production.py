"""
Production startup script - disables auto-reload to prevent interruptions
during long-running AI requests
"""
from app import app

if __name__ == '__main__':
    print('🚀 Check-in Analysis Agent running on http://localhost:3000')
    print('📊 Using AWS Bedrock for AI analysis')
    print('⚠️  Production mode - auto-reload disabled')
    print('   (Restart manually after code changes)')
    
    # Run without debug mode to prevent auto-reload
    app.run(host='0.0.0.0', port=3000, debug=False, use_reloader=False)
