from flask import Flask, render_template, request, jsonify, send_file
import json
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
    create_reminder, get_pending_reminders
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
