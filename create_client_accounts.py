"""
Script to create login accounts for existing clients
"""
from database import init_db, get_all_clients
from auth import create_user

def create_accounts_for_demo_clients():
    """Create login accounts for demo clients"""
    init_db()
    
    clients = get_all_clients()
    
    print("Creating login accounts for demo clients...")
    print("=" * 60)
    
    for client in clients:
        email = f"{client['name'].lower().replace(' ', '.')}@example.com"
        password = "welcome123"  # Default password
        
        try:
            user_id = create_user(email, password, 'client', client['id'])
            print(f"✅ Created account for {client['name']}")
            print(f"   Email: {email}")
            print(f"   Password: {password}")
            print()
        except Exception as e:
            print(f"⚠️  Account may already exist for {client['name']}: {e}")
            print()
    
    print("=" * 60)
    print("Client accounts created!")
    print("\nClients can now login at: http://localhost:3000/client/login")
    print("\nDefault password for all accounts: welcome123")

if __name__ == '__main__':
    create_accounts_for_demo_clients()
