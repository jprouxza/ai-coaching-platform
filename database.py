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
        
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'client',
            client_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_login DATETIME,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );
        
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_users_client ON users(client_id);
        
        CREATE TABLE IF NOT EXISTS progress_photos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            checkin_id INTEGER,
            photo_path TEXT NOT NULL,
            photo_type TEXT DEFAULT 'front',
            upload_date TEXT NOT NULL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id),
            FOREIGN KEY (checkin_id) REFERENCES checkins(id)
        );
        
        CREATE TABLE IF NOT EXISTS body_measurements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            checkin_id INTEGER,
            measurement_date TEXT NOT NULL,
            neck REAL,
            shoulders REAL,
            chest REAL,
            waist REAL,
            hips REAL,
            thigh_left REAL,
            thigh_right REAL,
            calf_left REAL,
            calf_right REAL,
            bicep_left REAL,
            bicep_right REAL,
            forearm_left REAL,
            forearm_right REAL,
            body_fat_percentage REAL,
            muscle_mass REAL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id),
            FOREIGN KEY (checkin_id) REFERENCES checkins(id)
        );
        
        CREATE INDEX IF NOT EXISTS idx_photos_client ON progress_photos(client_id);
        CREATE INDEX IF NOT EXISTS idx_measurements_client ON body_measurements(client_id);
        
        CREATE TABLE IF NOT EXISTS habits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            habit_name TEXT NOT NULL,
            habit_type TEXT DEFAULT 'boolean',
            target_value REAL,
            target_unit TEXT,
            frequency TEXT DEFAULT 'daily',
            active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );
        
        CREATE TABLE IF NOT EXISTS habit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            habit_id INTEGER NOT NULL,
            client_id INTEGER NOT NULL,
            log_date TEXT NOT NULL,
            completed INTEGER DEFAULT 0,
            value REAL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (habit_id) REFERENCES habits(id),
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );
        
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            notification_type TEXT NOT NULL,
            title TEXT NOT NULL,
            message TEXT,
            scheduled_date TEXT NOT NULL,
            sent INTEGER DEFAULT 0,
            sent_at DATETIME,
            delivery_method TEXT DEFAULT 'email',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );
        
        CREATE TABLE IF NOT EXISTS goals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id INTEGER NOT NULL,
            goal_type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            target_value REAL NOT NULL,
            current_value REAL,
            unit TEXT,
            start_date TEXT NOT NULL,
            target_date TEXT NOT NULL,
            status TEXT DEFAULT 'active',
            priority TEXT DEFAULT 'medium',
            category TEXT,
            is_smart INTEGER DEFAULT 1,
            specific TEXT,
            measurable TEXT,
            achievable TEXT,
            relevant TEXT,
            time_bound TEXT,
            completed_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );
        
        CREATE TABLE IF NOT EXISTS goal_milestones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            goal_id INTEGER NOT NULL,
            milestone_name TEXT NOT NULL,
            milestone_value REAL NOT NULL,
            percentage INTEGER NOT NULL,
            achieved INTEGER DEFAULT 0,
            achieved_at DATETIME,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (goal_id) REFERENCES goals(id)
        );
        
        CREATE TABLE IF NOT EXISTS goal_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            goal_id INTEGER NOT NULL,
            progress_date TEXT NOT NULL,
            value REAL NOT NULL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (goal_id) REFERENCES goals(id)
        );
        
        CREATE INDEX IF NOT EXISTS idx_habits_client ON habits(client_id);
        CREATE INDEX IF NOT EXISTS idx_habit_logs_client ON habit_logs(client_id, log_date);
        CREATE INDEX IF NOT EXISTS idx_notifications_scheduled ON notifications(scheduled_date, sent);
        CREATE INDEX IF NOT EXISTS idx_goals_client ON goals(client_id, status);
        CREATE INDEX IF NOT EXISTS idx_goal_milestones ON goal_milestones(goal_id);
        CREATE INDEX IF NOT EXISTS idx_goal_progress ON goal_progress(goal_id, progress_date);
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


# Progress Photos
def save_progress_photo(client_id, photo_path, photo_type='front', checkin_id=None, notes=''):
    conn = get_db()
    from datetime import datetime
    upload_date = datetime.now().strftime('%Y-%m-%d')
    
    cursor = conn.execute('''
        INSERT INTO progress_photos (client_id, checkin_id, photo_path, photo_type, upload_date, notes)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (client_id, checkin_id, photo_path, photo_type, upload_date, notes))
    
    photo_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return photo_id

def get_client_photos(client_id, limit=50):
    conn = get_db()
    rows = conn.execute('''
        SELECT * FROM progress_photos 
        WHERE client_id = ? 
        ORDER BY upload_date DESC, created_at DESC 
        LIMIT ?
    ''', (client_id, limit)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def delete_photo(photo_id):
    conn = get_db()
    conn.execute('DELETE FROM progress_photos WHERE id = ?', (photo_id,))
    conn.commit()
    conn.close()

# Body Measurements
def save_body_measurements(client_id, measurement_date, measurements, checkin_id=None, notes=''):
    conn = get_db()
    
    cursor = conn.execute('''
        INSERT INTO body_measurements (
            client_id, checkin_id, measurement_date,
            neck, shoulders, chest, waist, hips,
            thigh_left, thigh_right, calf_left, calf_right,
            bicep_left, bicep_right, forearm_left, forearm_right,
            body_fat_percentage, muscle_mass, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        client_id, checkin_id, measurement_date,
        measurements.get('neck'), measurements.get('shoulders'),
        measurements.get('chest'), measurements.get('waist'),
        measurements.get('hips'), measurements.get('thigh_left'),
        measurements.get('thigh_right'), measurements.get('calf_left'),
        measurements.get('calf_right'), measurements.get('bicep_left'),
        measurements.get('bicep_right'), measurements.get('forearm_left'),
        measurements.get('forearm_right'), measurements.get('body_fat_percentage'),
        measurements.get('muscle_mass'), notes
    ))
    
    measurement_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return measurement_id

def get_client_measurements(client_id, limit=50):
    conn = get_db()
    rows = conn.execute('''
        SELECT * FROM body_measurements 
        WHERE client_id = ? 
        ORDER BY measurement_date DESC, created_at DESC 
        LIMIT ?
    ''', (client_id, limit)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]


# Habits
def create_habit(client_id, habit_name, habit_type='boolean', target_value=None, target_unit=None, frequency='daily'):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO habits (client_id, habit_name, habit_type, target_value, target_unit, frequency)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (client_id, habit_name, habit_type, target_value, target_unit, frequency))
    habit_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return habit_id

def get_client_habits(client_id, active_only=True):
    conn = get_db()
    query = 'SELECT * FROM habits WHERE client_id = ?'
    params = [client_id]
    if active_only:
        query += ' AND active = 1'
    query += ' ORDER BY created_at DESC'
    
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def log_habit(habit_id, client_id, log_date, completed=0, value=None, notes=''):
    conn = get_db()
    
    # Check if log already exists for this date
    existing = conn.execute('''
        SELECT id FROM habit_logs WHERE habit_id = ? AND log_date = ?
    ''', (habit_id, log_date)).fetchone()
    
    if existing:
        # Update existing log
        conn.execute('''
            UPDATE habit_logs SET completed = ?, value = ?, notes = ?
            WHERE id = ?
        ''', (completed, value, notes, existing['id']))
        log_id = existing['id']
    else:
        # Create new log
        cursor = conn.execute('''
            INSERT INTO habit_logs (habit_id, client_id, log_date, completed, value, notes)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (habit_id, client_id, log_date, completed, value, notes))
        log_id = cursor.lastrowid
    
    conn.commit()
    conn.close()
    return log_id

def get_habit_logs(client_id, start_date=None, end_date=None, limit=30):
    conn = get_db()
    query = 'SELECT * FROM habit_logs WHERE client_id = ?'
    params = [client_id]
    
    if start_date:
        query += ' AND log_date >= ?'
        params.append(start_date)
    if end_date:
        query += ' AND log_date <= ?'
        params.append(end_date)
    
    query += ' ORDER BY log_date DESC LIMIT ?'
    params.append(limit)
    
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def delete_habit(habit_id):
    conn = get_db()
    conn.execute('UPDATE habits SET active = 0 WHERE id = ?', (habit_id,))
    conn.commit()
    conn.close()

# Notifications
def create_notification(client_id, notification_type, title, message, scheduled_date, delivery_method='email'):
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO notifications (client_id, notification_type, title, message, scheduled_date, delivery_method)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (client_id, notification_type, title, message, scheduled_date, delivery_method))
    notification_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return notification_id

def get_pending_notifications():
    conn = get_db()
    from datetime import datetime
    today = datetime.now().strftime('%Y-%m-%d')
    
    rows = conn.execute('''
        SELECT * FROM notifications 
        WHERE sent = 0 AND scheduled_date <= ?
        ORDER BY scheduled_date
    ''', (today,)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def mark_notification_sent(notification_id):
    conn = get_db()
    from datetime import datetime
    sent_at = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    
    conn.execute('''
        UPDATE notifications SET sent = 1, sent_at = ?
        WHERE id = ?
    ''', (sent_at, notification_id))
    conn.commit()
    conn.close()

def get_client_notifications(client_id, limit=20):
    conn = get_db()
    rows = conn.execute('''
        SELECT * FROM notifications 
        WHERE client_id = ?
        ORDER BY scheduled_date DESC
        LIMIT ?
    ''', (client_id, limit)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]


# Goals Management
def create_goal(client_id, goal_type, title, description, target_value, unit, start_date, target_date, 
                category=None, priority='medium', specific=None, measurable=None, achievable=None, 
                relevant=None, time_bound=None):
    """Create a new goal"""
    conn = get_db()
    cursor = conn.execute('''
        INSERT INTO goals (client_id, goal_type, title, description, target_value, unit, 
                          start_date, target_date, category, priority, specific, measurable, 
                          achievable, relevant, time_bound)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (client_id, goal_type, title, description, target_value, unit, start_date, target_date,
          category, priority, specific, measurable, achievable, relevant, time_bound))
    goal_id = cursor.lastrowid
    
    # Create default milestones (25%, 50%, 75%, 100%)
    milestones = [
        ('25% Complete', target_value * 0.25, 25),
        ('Halfway There!', target_value * 0.50, 50),
        ('75% Complete', target_value * 0.75, 75),
        ('Goal Achieved!', target_value, 100)
    ]
    
    for name, value, percentage in milestones:
        conn.execute('''
            INSERT INTO goal_milestones (goal_id, milestone_name, milestone_value, percentage)
            VALUES (?, ?, ?, ?)
        ''', (goal_id, name, value, percentage))
    
    conn.commit()
    conn.close()
    return goal_id

def get_client_goals(client_id, status=None):
    """Get all goals for a client"""
    conn = get_db()
    
    if status:
        query = 'SELECT * FROM goals WHERE client_id = ? AND status = ? ORDER BY created_at DESC'
        rows = conn.execute(query, (client_id, status)).fetchall()
    else:
        query = 'SELECT * FROM goals WHERE client_id = ? ORDER BY created_at DESC'
        rows = conn.execute(query, (client_id,)).fetchall()
    
    conn.close()
    return [dict_from_row(row) for row in rows]

def get_goal(goal_id):
    """Get a specific goal"""
    conn = get_db()
    row = conn.execute('SELECT * FROM goals WHERE id = ?', (goal_id,)).fetchone()
    conn.close()
    return dict_from_row(row)

def update_goal(goal_id, **kwargs):
    """Update goal fields"""
    conn = get_db()
    
    # Build update query dynamically
    fields = []
    values = []
    for key, value in kwargs.items():
        fields.append(f"{key} = ?")
        values.append(value)
    
    if fields:
        fields.append("updated_at = CURRENT_TIMESTAMP")
        query = f"UPDATE goals SET {', '.join(fields)} WHERE id = ?"
        values.append(goal_id)
        conn.execute(query, values)
        conn.commit()
    
    conn.close()

def update_goal_progress(goal_id, value, notes=''):
    """Update goal progress"""
    from datetime import datetime
    conn = get_db()
    
    # Update current value
    conn.execute('UPDATE goals SET current_value = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', 
                (value, goal_id))
    
    # Log progress
    today = datetime.now().strftime('%Y-%m-%d')
    conn.execute('''
        INSERT INTO goal_progress (goal_id, progress_date, value, notes)
        VALUES (?, ?, ?, ?)
    ''', (goal_id, today, value, notes))
    
    # Check and update milestones
    goal = dict_from_row(conn.execute('SELECT * FROM goals WHERE id = ?', (goal_id,)).fetchone())
    milestones = conn.execute('''
        SELECT * FROM goal_milestones WHERE goal_id = ? AND achieved = 0 ORDER BY percentage
    ''', (goal_id,)).fetchall()
    
    for milestone in milestones:
        milestone_dict = dict_from_row(milestone)
        if value >= milestone_dict['milestone_value']:
            conn.execute('''
                UPDATE goal_milestones 
                SET achieved = 1, achieved_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            ''', (milestone_dict['id'],))
    
    # Check if goal is complete
    if value >= goal['target_value'] and goal['status'] != 'completed':
        conn.execute('''
            UPDATE goals 
            SET status = 'completed', completed_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        ''', (goal_id,))
    
    conn.commit()
    conn.close()

def get_goal_milestones(goal_id):
    """Get milestones for a goal"""
    conn = get_db()
    rows = conn.execute('''
        SELECT * FROM goal_milestones WHERE goal_id = ? ORDER BY percentage
    ''', (goal_id,)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def get_goal_progress_history(goal_id, limit=30):
    """Get progress history for a goal"""
    conn = get_db()
    rows = conn.execute('''
        SELECT * FROM goal_progress 
        WHERE goal_id = ? 
        ORDER BY progress_date DESC 
        LIMIT ?
    ''', (goal_id, limit)).fetchall()
    conn.close()
    return [dict_from_row(row) for row in rows]

def delete_goal(goal_id):
    """Delete a goal and its related data"""
    conn = get_db()
    conn.execute('DELETE FROM goal_progress WHERE goal_id = ?', (goal_id,))
    conn.execute('DELETE FROM goal_milestones WHERE goal_id = ?', (goal_id,))
    conn.execute('DELETE FROM goals WHERE id = ?', (goal_id,))
    conn.commit()
    conn.close()

def get_goal_statistics(client_id):
    """Get goal statistics for a client"""
    conn = get_db()
    
    stats = {
        'total_goals': 0,
        'active_goals': 0,
        'completed_goals': 0,
        'completion_rate': 0,
        'average_progress': 0,
        'milestones_achieved': 0,
        'total_milestones': 0
    }
    
    # Count goals
    row = conn.execute('''
        SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
        FROM goals WHERE client_id = ?
    ''', (client_id,)).fetchone()
    
    if row:
        stats['total_goals'] = row['total']
        stats['active_goals'] = row['active']
        stats['completed_goals'] = row['completed']
        if row['total'] > 0:
            stats['completion_rate'] = (row['completed'] / row['total']) * 100
    
    # Average progress
    row = conn.execute('''
        SELECT AVG(CASE 
            WHEN target_value > 0 THEN (current_value / target_value) * 100 
            ELSE 0 
        END) as avg_progress
        FROM goals WHERE client_id = ? AND status = 'active'
    ''', (client_id,)).fetchone()
    
    if row and row['avg_progress']:
        stats['average_progress'] = row['avg_progress']
    
    # Milestones
    row = conn.execute('''
        SELECT 
            COUNT(*) as total,
            SUM(achieved) as achieved
        FROM goal_milestones gm
        JOIN goals g ON gm.goal_id = g.id
        WHERE g.client_id = ?
    ''', (client_id,)).fetchone()
    
    if row:
        stats['total_milestones'] = row['total']
        stats['milestones_achieved'] = row['achieved']
    
    conn.close()
    return stats
