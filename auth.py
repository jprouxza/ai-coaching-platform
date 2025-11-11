"""
Authentication and session management
"""
import hashlib
import secrets
from functools import wraps
from flask import session, redirect, url_for, request
from database import get_db

def hash_password(password):
    """Hash a password for storing"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(stored_password, provided_password):
    """Verify a stored password against one provided by user"""
    return stored_password == hash_password(provided_password)

def generate_token():
    """Generate a secure random token"""
    return secrets.token_urlsafe(32)

def login_required(f):
    """Decorator to require login for routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login', next=request.url))
        return f(*args, **kwargs)
    return decorated_function

def coach_required(f):
    """Decorator to require coach role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session or session.get('role') != 'coach':
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

def client_required(f):
    """Decorator to require client role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session or session.get('role') != 'client':
            # For API endpoints, return JSON error instead of redirect
            if request.path.startswith('/api/'):
                from flask import jsonify
                return jsonify({'error': 'Authentication required'}), 401
            return redirect(url_for('client_login'))
        return f(*args, **kwargs)
    return decorated_function

def create_user(email, password, role='client', client_id=None):
    """Create a new user account"""
    conn = get_db()
    password_hash = hash_password(password)
    
    cursor = conn.execute(
        'INSERT INTO users (email, password_hash, role, client_id) VALUES (?, ?, ?, ?)',
        (email, password_hash, role, client_id)
    )
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return user_id

def authenticate_user(email, password):
    """Authenticate a user and return user data"""
    conn = get_db()
    user = conn.execute(
        'SELECT * FROM users WHERE email = ?',
        (email,)
    ).fetchone()
    conn.close()
    
    if user and verify_password(user['password_hash'], password):
        return dict(user)
    return None

def get_user(user_id):
    """Get user by ID"""
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    return dict(user) if user else None
