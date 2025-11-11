import sqlite3
import json
from datetime import datetime

DB_PATH = 'data/checkins.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS clients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT,
            goal TEXT,
            age INTEGER,
            gender TEXT,
            height REAL,
            height_unit TEXT DEFAULT 'inches',
            activity_level TEXT,
            target_weight REAL,
            target_weight_unit TEXT DEFAULT 'lbs',
            dietary_restrictions TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS checkins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            weight REAL,
            weight_unit TEXT DEFAULT 'lbs',
            energy_level INTEGER,
            sleep_quality INTEGER,
            adherence INTEGER,
            hunger_levels INTEGER,
            notes TEXT,
            measurements TEXT,
            photos TEXT,
            analysis TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE TABLE IF NOT EXISTS meal_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            calories INTEGER,
            protein INTEGER,
            carbs INTEGER,
            fats INTEGER,
            meals TEXT,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE TABLE IF NOT EXISTS workout_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            exercises TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            sender TEXT NOT NULL,
            message TEXT NOT NULL,
            read INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE TABLE IF NOT EXISTS reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            reminder_type TEXT NOT NULL,
            scheduled_date TEXT NOT NULL,
            message TEXT,
            sent INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE INDEX IF NOT EXISTS idx_checkins_client_date 
        ON checkins(client_id, date);
        
        CREATE INDEX IF NOT EXISTS idx_messages_client 
        ON messages(client_id, created_at);
        
        CREATE INDEX IF NOT EXISTS idx_reminders_scheduled 
        ON reminders(scheduled_date, sent);
    ''')
    conn.commit()
    conn.close()

def dict_from_row(row):
    return dict(zip(row.keys(), row)) if row else None

def get_all_clients():
    conn = get_db()
    rows = conn.execute('SELECT * FROM clients ORDER BY name').fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def get_client(client_id):
    conn = get_db()
    row = conn.execute('SELECT * FROM clients WHERE id = ?', (client_id,)).fetchone()
    conn.close()
    return dict_from_row(row)

def create_client(name, email, goal, **kwargs):
    conn = get_db()
    
    fields = ['name', 'email', 'goal']
    values = [name, email, goal]
    
    optional_fields = ['age', 'gender', 'height', 'height_unit', 'activity_level', 
                      'target_weight', 'target_weight_unit', 'dietary_restrictions']
    
    for field in optional_fields:
        if field in kwargs and kwargs[field]:
            fields.append(field)
            values.append(kwargs[field])
    
    placeholders = ', '.join(['?' for _ in values])
    field_names = ', '.join(fields)
    
    cursor = conn.execute(
        f'INSERT INTO clients ({field_names}) VALUES ({placeholders})',
        values
    )
    client_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return client_id

def get_client_checkins(client_id, limit=10):
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM checkins WHERE client_id = ? ORDER BY date DESC LIMIT ?',
        (client_id, limit)
    ).fetchall()
    conn.close()
    
    checkins = []
    for row in rows:
        checkin = dict_from_row(row)
        if checkin and checkin.get('measurements'):
            try:
                checkin['measurements'] = json.loads(checkin['measurements'])
            except:
                pass
        checkins.append(checkin)
    return checkins

def create_checkin(data):
    conn = get_db()
    
    measurements = data.get('measurements')
    if measurements and isinstance(measurements, dict):
        measurements = json.dumps(measurements)
    
    cursor = conn.execute('''
        INSERT INTO checkins (
            client_id, date, weight, weight_unit, energy_level,
            sleep_quality, adherence, hunger_levels, notes, measurements, analysis
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data['client_id'],
        data['date'],
        data.get('weight'),
        data.get('weight_unit', 'lbs'),
        data.get('energy_level'),
        data.get('sleep_quality'),
        data.get('adherence'),
        data.get('hunger_levels'),
        data.get('notes'),
        measurements,
        data.get('analysis')
    ))
    
    checkin_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return checkin_id

def get_checkin(checkin_id):
    conn = get_db()
    row = conn.execute('SELECT * FROM checkins WHERE id = ?', (checkin_id,)).fetchone()
    conn.close()
    
    checkin = dict_from_row(row)
    if checkin and checkin.get('measurements'):
        try:
            checkin['measurements'] = json.loads(checkin['measurements'])
        except:
            pass
    return checkin


# Meal Plans
def create_meal_plan(client_id, name, calories, protein, carbs, fats, meals, notes=''):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO meal_plans (client_id, name, calories, protein, carbs, fats, meals, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (client_id, name, calories, protein, carbs, fats, json.dumps(meals), notes))
    plan_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return plan_id

def get_client_meal_plans(client_id):
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM meal_plans WHERE client_id = ? ORDER BY created_at DESC',
        (client_id,)
    ).fetchall()
    conn.close()
    
    plans = []
    for row in rows:
        plan = dict_from_row(row)
        if plan and plan.get('meals'):
            plan['meals'] = json.loads(plan['meals'])
        plans.append(plan)
    return plans

# Workout Plans
def create_workout_plan(client_id, name, description, exercises):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO workout_plans (client_id, name, description, exercises)
        VALUES (?, ?, ?, ?)
    ''', (client_id, name, description, json.dumps(exercises)))
    plan_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return plan_id

def get_client_workout_plans(client_id):
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM workout_plans WHERE client_id = ? ORDER BY created_at DESC',
        (client_id,)
    ).fetchall()
    conn.close()
    
    plans = []
    for row in rows:
        plan = dict_from_row(row)
        if plan and plan.get('exercises'):
            plan['exercises'] = json.loads(plan['exercises'])
        plans.append(plan)
    return plans

# Messages
def create_message(client_id, sender, message):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO messages (client_id, sender, message)
        VALUES (?, ?, ?)
    ''', (client_id, sender, message))
    message_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return message_id

def get_client_messages(client_id, limit=50):
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM messages WHERE client_id = ? ORDER BY created_at DESC LIMIT ?',
        (client_id, limit)
    ).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def mark_message_read(message_id):
    conn = get_db()
    conn.execute('UPDATE messages SET read = 1 WHERE id = ?', (message_id,))
    conn.commit()
    conn.close()

# Reminders
def create_reminder(client_id, reminder_type, scheduled_date, message=''):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO reminders (client_id, reminder_type, scheduled_date, message)
        VALUES (?, ?, ?, ?)
    ''', (client_id, reminder_type, scheduled_date, message))
    reminder_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return reminder_id

def get_pending_reminders():
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM reminders WHERE sent = 0 AND scheduled_date <= date("now") ORDER BY scheduled_date',
    ).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def mark_reminder_sent(reminder_id):
    conn = get_db()
    conn.execute('UPDATE reminders SET sent = 1 WHERE id = ?', (reminder_id,))
    conn.commit()
    conn.close()
