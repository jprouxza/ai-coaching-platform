from flask import Flask, render_template, request, jsonify, send_file, session, redirect
import json
import os
from datetime import datetime, timedelta
from agent import analyze_checkin
from agents.nutrition_agent import calculate_macros, generate_meal_plan
from agents.workout_agent import generate_workout_plan
from agents.messaging_agent import generate_message
from database import (
    init_db, get_all_clients, get_client, create_client,
    get_client_checkins, create_checkin, get_checkin,
    create_meal_plan, get_client_meal_plans,
    create_workout_plan, get_client_workout_plans,
    create_message, get_client_messages, mark_message_read,
    create_reminder, get_pending_reminders,
    save_progress_photo, get_client_photos, delete_photo,
    save_body_measurements, get_client_measurements,
    create_habit, get_client_habits, log_habit, get_habit_logs, delete_habit,
    create_notification, get_pending_notifications, mark_notification_sent, get_client_notifications,
    create_goal, get_client_goals, get_goal, update_goal, update_goal_progress,
    get_goal_milestones, get_goal_progress_history, delete_goal, get_goal_statistics
)
from utils.report_generator import generate_pdf_report
from utils.photo_handler import save_progress_photo

app = Flask(__name__)
init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/clients', methods=['GET', 'POST'])
def clients():
    if request.method == 'GET':
        return jsonify(get_all_clients())
    
    data = request.json
    client_id = create_client(
        data['name'], 
        data.get('email'), 
        data.get('goal'),
        age=data.get('age'),
        gender=data.get('gender'),
        height=data.get('height'),
        height_unit=data.get('height_unit'),
        activity_level=data.get('activity_level'),
        target_weight=data.get('target_weight'),
        target_weight_unit=data.get('target_weight_unit'),
        dietary_restrictions=data.get('dietary_restrictions')
    )
    return jsonify({'id': client_id, **data})

@app.route('/api/clients/<int:client_id>')
def get_client_route(client_id):
    client = get_client(client_id)
    if not client:
        return jsonify({'error': 'Client not found'}), 404
    return jsonify(client)

@app.route('/api/clients/<int:client_id>/checkins')
def client_checkins(client_id):
    checkins = get_client_checkins(client_id)
    return jsonify(checkins)

@app.route('/api/checkins', methods=['POST'])
def checkins():
    try:
        data = request.json
        
        # Get client info and history
        client = get_client(data['client_id'])
        history = get_client_checkins(data['client_id'], limit=5)
        
        # Prepare data for AI analysis
        analysis_data = {
            'date': data['date'],
            'clientName': client['name'],
            'goal': client.get('goal', ''),
            'weight': data['weight'],
            'weightUnit': data.get('weight_unit', 'lbs'),
            'energyLevel': data.get('energy_level'),
            'sleepQuality': data.get('sleep_quality'),
            'adherence': data.get('adherence'),
            'hungerLevels': data.get('hunger_levels'),
            'notes': data.get('notes', '')
        }
        
        # Generate AI analysis
        print('Generating AI analysis...')
        analysis = analyze_checkin(analysis_data, history)
        
        # Save checkin with analysis
        data['analysis'] = analysis
        checkin_id = create_checkin(data)
        
        return jsonify({'id': checkin_id, **data})
    except Exception as e:
        print(f'Error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/checkins/<int:checkin_id>')
def get_checkin_route(checkin_id):
    checkin = get_checkin(checkin_id)
    if not checkin:
        return jsonify({'error': 'Check-in not found'}), 404
    return jsonify(checkin)

# Nutrition endpoints
@app.route('/api/clients/<int:client_id>/macros', methods=['POST'])
def calculate_client_macros(client_id):
    try:
        client = get_client(client_id)
        data = request.json
        
        client_data = {**client, **data}
        macros = calculate_macros(client_data)
        
        return jsonify(macros)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/clients/<int:client_id>/meal-plans', methods=['GET', 'POST'])
def meal_plans(client_id):
    if request.method == 'GET':
        plans = get_client_meal_plans(client_id)
        return jsonify(plans)
    
    try:
        data = request.json
        client = get_client(client_id)
        
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        
        # Calculate macros if not provided
        if 'macros' not in data:
            print('Calculating macros...')
            macros = calculate_macros({**client, **data})
            if not macros:
                return jsonify({'error': 'Failed to calculate macros'}), 500
        else:
            macros = data['macros']
        
        # Generate meal plan
        print(f'Generating meal plan for {client["name"]}...')
        meal_plan = generate_meal_plan({**client, **data}, macros, days=data.get('days', 7))
        
        if meal_plan:
            print('Meal plan generated successfully, saving to database...')
            plan_id = create_meal_plan(
                client_id,
                f"Meal Plan - {datetime.now().strftime('%Y-%m-%d')}",
                macros['calories'],
                macros['protein'],
                macros['carbs'],
                macros['fats'],
                meal_plan,
                macros.get('rationale', '')
            )
            print(f'Meal plan saved with ID: {plan_id}')
            return jsonify({'id': plan_id, 'macros': macros, 'plan': meal_plan})
        else:
            print('Meal plan generation returned None')
            return jsonify({'error': 'Failed to generate meal plan'}), 500
    except Exception as e:
        import traceback
        print(f'Error generating meal plan: {str(e)}')
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

# Workout endpoints
@app.route('/api/clients/<int:client_id>/workout-plans', methods=['GET', 'POST'])
def workout_plans(client_id):
    if request.method == 'GET':
        plans = get_client_workout_plans(client_id)
        return jsonify(plans)
    
    try:
        data = request.json
        client = get_client(client_id)
        
        print('Generating workout plan...')
        workout_plan = generate_workout_plan({**client, **data}, weeks=data.get('weeks', 4))
        
        if workout_plan:
            plan_id = create_workout_plan(
                client_id,
                workout_plan.get('program_name', 'Workout Plan'),
                workout_plan.get('overview', ''),
                workout_plan
            )
            return jsonify({'id': plan_id, 'plan': workout_plan})
        else:
            return jsonify({'error': 'Failed to generate workout plan'}), 500
    except Exception as e:
        print(f'Error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# Messaging endpoints
@app.route('/api/clients/<int:client_id>/messages', methods=['GET', 'POST'])
def messages(client_id):
    if request.method == 'GET':
        msgs = get_client_messages(client_id)
        return jsonify(msgs)
    
    try:
        data = request.json
        message_id = create_message(client_id, data['sender'], data['message'])
        return jsonify({'id': message_id, **data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/messages/<int:message_id>/read', methods=['POST'])
def mark_read(message_id):
    try:
        mark_message_read(message_id)
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/messages/generate', methods=['POST'])
def generate_ai_message():
    try:
        data = request.json
        message = generate_message(data.get('context', {}), data.get('type', 'general'))
        return jsonify({'message': message})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Reminders
@app.route('/api/clients/<int:client_id>/reminders', methods=['POST'])
def create_client_reminder(client_id):
    try:
        data = request.json
        reminder_id = create_reminder(
            client_id,
            data['reminder_type'],
            data['scheduled_date'],
            data.get('message', '')
        )
        return jsonify({'id': reminder_id, **data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reminders/pending')
def pending_reminders():
    try:
        reminders = get_pending_reminders()
        return jsonify(reminders)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Reports
@app.route('/api/clients/<int:client_id>/report')
def generate_report(client_id):
    try:
        client = get_client(client_id)
        checkins = get_client_checkins(client_id, limit=12)
        
        report_path = generate_pdf_report(client, checkins)
        return send_file(report_path, as_attachment=True, download_name=f"{client['name']}_report.txt")
    except Exception as e:
        print(f'Report error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# Progress charts data
@app.route('/api/clients/<int:client_id>/progress-data')
def progress_data(client_id):
    try:
        checkins = get_client_checkins(client_id, limit=50)
        
        # Reverse to get chronological order
        checkins.reverse()
        
        data = {
            'dates': [c['date'] for c in checkins],
            'weight': [c['weight'] for c in checkins if c.get('weight')],
            'energy': [c['energy_level'] for c in checkins if c.get('energy_level')],
            'adherence': [c['adherence'] for c in checkins if c.get('adherence')],
            'sleep': [c['sleep_quality'] for c in checkins if c.get('sleep_quality')]
        }
        
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print('🚀 Check-in Analysis Agent running on http://localhost:3000')
    print('📊 Using AWS Bedrock for AI analysis')
    app.run(host='0.0.0.0', port=3000, debug=True)


# Authentication and Client Portal Routes
from auth import (
    login_required, coach_required, client_required,
    authenticate_user, create_user, get_user
)

app.secret_key = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_PERMANENT'] = True
app.config['PERMANENT_SESSION_LIFETIME'] = 86400  # 24 hours

@app.route('/client/login', methods=['GET', 'POST'])
def client_login():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        
        user = authenticate_user(email, password)
        
        if user and user['role'] == 'client':
            session['user_id'] = user['id']
            session['role'] = user['role']
            session['client_id'] = user['client_id']
            return redirect('/client/portal')
        else:
            return render_template('client_login.html', error='Invalid email or password')
    
    return render_template('client_login.html')

@app.route('/client/portal')
@client_required
def client_portal():
    client_id = session.get('client_id')
    client = get_client(client_id)
    return render_template('client_portal.html', client=client)

@app.route('/client/logout')
def client_logout():
    session.clear()
    return redirect('/client/login')

# Client API endpoints
@app.route('/api/client/dashboard')
@client_required
def client_dashboard():
    try:
        client_id = session.get('client_id')
        checkins = get_client_checkins(client_id, limit=10)
        
        # Calculate stats
        current_weight = checkins[0]['weight'] if checkins else None
        total_checkins = len(checkins)
        
        # Calculate streak (consecutive weeks)
        streak = 0
        if checkins:
            from datetime import datetime, timedelta
            last_date = datetime.strptime(checkins[0]['date'], '%Y-%m-%d')
            streak = 1
            for i in range(1, len(checkins)):
                current_date = datetime.strptime(checkins[i]['date'], '%Y-%m-%d')
                days_diff = (last_date - current_date).days
                if 5 <= days_diff <= 9:  # Within a week
                    streak += 1
                    last_date = current_date
                else:
                    break
        
        return jsonify({
            'current_weight': current_weight,
            'total_checkins': total_checkins,
            'streak': streak,
            'recent_checkins': checkins[:5]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/submit-checkin', methods=['POST'])
@client_required
def client_submit_checkin():
    try:
        data = request.json
        client_id = session.get('client_id')
        client = get_client(client_id)
        
        # Add client_id to data
        data['client_id'] = client_id
        
        # Get history for analysis
        history = get_client_checkins(client_id, limit=5)
        
        # Prepare data for AI analysis
        analysis_data = {
            'date': data['date'],
            'clientName': client['name'],
            'goal': client.get('goal', ''),
            'weight': data['weight'],
            'weightUnit': data.get('weight_unit', 'lbs'),
            'energyLevel': data.get('energy_level'),
            'sleepQuality': data.get('sleep_quality'),
            'adherence': data.get('adherence'),
            'hungerLevels': data.get('hunger_levels'),
            'notes': data.get('notes', '')
        }
        
        # Generate AI analysis
        print('Generating AI analysis for client check-in...')
        analysis = analyze_checkin(analysis_data, history)
        
        # Save checkin with analysis
        data['analysis'] = analysis
        checkin_id = create_checkin(data)
        
        # Don't send analysis to client - only confirmation
        return jsonify({
            'id': checkin_id,
            'message': 'Check-in submitted successfully. Your coach will review it soon.'
        })
    except Exception as e:
        print(f'Error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/meal-plans')
@client_required
def client_meal_plans():
    try:
        client_id = session.get('client_id')
        plans = get_client_meal_plans(client_id)
        return jsonify(plans)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/workout-plans')
@client_required
def client_workout_plans():
    try:
        client_id = session.get('client_id')
        plans = get_client_workout_plans(client_id)
        return jsonify(plans)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/messages', methods=['GET', 'POST'])
@client_required
def client_messages():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            msgs = get_client_messages(client_id)
            return jsonify(msgs)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        data = request.json
        message_id = create_message(client_id, 'client', data['message'])
        return jsonify({'id': message_id, **data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/progress')
@client_required
def client_progress():
    try:
        client_id = session.get('client_id')
        checkins = get_client_checkins(client_id, limit=50)
        
        # Reverse to get chronological order
        checkins.reverse()
        
        data = {
            'dates': [c['date'] for c in checkins],
            'weight': [c['weight'] for c in checkins if c.get('weight')],
            'energy': [c['energy_level'] for c in checkins if c.get('energy_level')],
            'adherence': [c['adherence'] for c in checkins if c.get('adherence')],
            'sleep': [c['sleep_quality'] for c in checkins if c.get('sleep_quality')]
        }
        
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Utility route to create client accounts
@app.route('/api/admin/create-client-account', methods=['POST'])
def create_client_account():
    """Create a login account for an existing client"""
    try:
        data = request.json
        client_id = data['client_id']
        email = data['email']
        password = data.get('password', 'welcome123')  # Default password
        
        # Check if client exists
        client = get_client(client_id)
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        
        # Create user account
        user_id = create_user(email, password, 'client', client_id)
        
        return jsonify({
            'user_id': user_id,
            'email': email,
            'client_id': client_id,
            'message': 'Client account created successfully'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Progress Photos Routes
@app.route('/api/client/photos', methods=['GET', 'POST'])
@client_required
def client_photos():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            photos = get_client_photos(client_id)
            return jsonify(photos)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        # Handle file upload
        if 'photo' not in request.files:
            return jsonify({'error': 'No photo provided'}), 400
        
        file = request.files['photo']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Save photo
        from werkzeug.utils import secure_filename
        import os
        from datetime import datetime
        
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        photo_filename = f"{client_id}_{timestamp}_{filename}"
        
        photo_dir = os.path.join('data', 'photos', str(client_id))
        os.makedirs(photo_dir, exist_ok=True)
        
        photo_path = os.path.join(photo_dir, photo_filename)
        file.save(photo_path)
        
        # Save to database
        photo_type = request.form.get('photo_type', 'front')
        notes = request.form.get('notes', '')
        
        photo_id = save_progress_photo(client_id, photo_path, photo_type, notes=notes)
        
        return jsonify({
            'id': photo_id,
            'photo_path': photo_path,
            'message': 'Photo uploaded successfully'
        })
    except Exception as e:
        print(f'Error uploading photo: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/photos/<int:photo_id>', methods=['DELETE'])
@client_required
def delete_client_photo(photo_id):
    try:
        delete_photo(photo_id)
        return jsonify({'message': 'Photo deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Body Measurements Routes
@app.route('/api/client/measurements', methods=['GET', 'POST'])
@client_required
def client_measurements():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            measurements = get_client_measurements(client_id)
            return jsonify(measurements)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        data = request.json
        measurement_date = data.get('measurement_date')
        measurements = data.get('measurements', {})
        notes = data.get('notes', '')
        
        measurement_id = save_body_measurements(
            client_id, measurement_date, measurements, notes=notes
        )
        
        return jsonify({
            'id': measurement_id,
            'message': 'Measurements saved successfully'
        })
    except Exception as e:
        print(f'Error saving measurements: {str(e)}')
        return jsonify({'error': str(e)}), 500

# Serve photos
@app.route('/photos/<int:client_id>/<path:filename>')
def serve_photo(client_id, filename):
    from flask import send_from_directory
    import os
    photo_dir = os.path.join('data', 'photos', str(client_id))
    return send_from_directory(photo_dir, filename)

# Import missing functions
from database import (
    save_progress_photo, get_client_photos, delete_photo,
    save_body_measurements, get_client_measurements
)


# Habits Routes
@app.route('/api/client/habits', methods=['GET', 'POST'])
@client_required
def client_habits():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            habits = get_client_habits(client_id)
            return jsonify(habits)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        data = request.json
        habit_id = create_habit(
            client_id,
            data['habit_name'],
            data.get('habit_type', 'boolean'),
            data.get('target_value'),
            data.get('target_unit'),
            data.get('frequency', 'daily')
        )
        return jsonify({'id': habit_id, 'message': 'Habit created successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/habits/<int:habit_id>', methods=['DELETE'])
@client_required
def delete_client_habit(habit_id):
    try:
        delete_habit(habit_id)
        return jsonify({'message': 'Habit deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/habit-logs', methods=['GET', 'POST'])
@client_required
def client_habit_logs():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            start_date = request.args.get('start_date')
            end_date = request.args.get('end_date')
            logs = get_habit_logs(client_id, start_date, end_date)
            return jsonify(logs)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        data = request.json
        log_id = log_habit(
            data['habit_id'],
            client_id,
            data['log_date'],
            data.get('completed', 0),
            data.get('value'),
            data.get('notes', '')
        )
        return jsonify({'id': log_id, 'message': 'Habit logged successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Goals Routes
@app.route('/api/client/goals', methods=['GET', 'POST'])
@client_required
def client_goals():
    client_id = session.get('client_id')
    
    if request.method == 'GET':
        try:
            status = request.args.get('status')
            goals = get_client_goals(client_id, status)
            return jsonify(goals)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    try:
        data = request.json
        goal_id = create_goal(
            client_id,
            data['goal_type'],
            data['title'],
            data.get('description', ''),
            float(data['target_value']),
            data.get('unit', ''),
            data['start_date'],
            data['target_date'],
            data.get('category'),
            data.get('priority', 'medium'),
            data.get('specific'),
            data.get('measurable'),
            data.get('achievable'),
            data.get('relevant'),
            data.get('time_bound')
        )
        return jsonify({'id': goal_id, 'message': 'Goal created successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/goals/<int:goal_id>', methods=['GET', 'PUT', 'DELETE'])
@client_required
def client_goal_detail(goal_id):
    if request.method == 'GET':
        try:
            goal = get_goal(goal_id)
            if not goal:
                return jsonify({'error': 'Goal not found'}), 404
            
            milestones = get_goal_milestones(goal_id)
            progress_history = get_goal_progress_history(goal_id)
            
            return jsonify({
                'goal': goal,
                'milestones': milestones,
                'progress_history': progress_history
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'PUT':
        try:
            data = request.json
            update_goal(goal_id, **data)
            return jsonify({'message': 'Goal updated successfully'})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'DELETE':
        try:
            delete_goal(goal_id)
            return jsonify({'message': 'Goal deleted successfully'})
        except Exception as e:
            return jsonify({'error': str(e)}), 500

@app.route('/api/client/goals/<int:goal_id>/progress', methods=['POST'])
@client_required
def update_client_goal_progress(goal_id):
    try:
        data = request.json
        update_goal_progress(goal_id, float(data['value']), data.get('notes', ''))
        return jsonify({'message': 'Progress updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/client/goal-statistics', methods=['GET'])
@client_required
def client_goal_statistics():
    try:
        client_id = session.get('client_id')
        stats = get_goal_statistics(client_id)
        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Notification scheduler (run this periodically)
@app.route('/api/admin/send-notifications', methods=['POST'])
def send_notifications():
    """Send pending notifications - call this from a cron job"""
    try:
        notifications = get_pending_notifications()
        sent_count = 0
        
        for notif in notifications:
            # Here you would integrate with email/SMS service
            # For now, just mark as sent
            print(f"Sending notification to client {notif['client_id']}: {notif['title']}")
            mark_notification_sent(notif['id'])
            sent_count += 1
        
        return jsonify({
            'message': f'Sent {sent_count} notifications',
            'count': sent_count
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Auto-schedule check-in reminders
@app.route('/api/admin/schedule-checkin-reminders', methods=['POST'])
def schedule_checkin_reminders():
    """Schedule check-in reminders for all clients"""
    try:
        from datetime import datetime, timedelta
        
        clients = get_all_clients()
        scheduled_count = 0
        
        # Schedule for next Monday
        today = datetime.now()
        days_until_monday = (7 - today.weekday()) % 7
        if days_until_monday == 0:
            days_until_monday = 7
        next_monday = (today + timedelta(days=days_until_monday)).strftime('%Y-%m-%d')
        
        for client in clients:
            # Check if reminder already scheduled
            existing = get_client_notifications(client['id'], limit=5)
            already_scheduled = any(
                n['scheduled_date'] == next_monday and n['notification_type'] == 'checkin_reminder'
                for n in existing
            )
            
            if not already_scheduled:
                create_notification(
                    client['id'],
                    'checkin_reminder',
                    'Weekly Check-in Reminder',
                    f"Hi {client['name']}! Time for your weekly check-in. Track your progress and stay on track with your goals!",
                    next_monday
                )
                scheduled_count += 1
        
        return jsonify({
            'message': f'Scheduled {scheduled_count} check-in reminders',
            'count': scheduled_count,
            'date': next_monday
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
