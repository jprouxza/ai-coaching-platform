"""
Demo data script to populate the database with sample clients and check-ins
Run this to test the platform with realistic data
"""

from database import init_db, create_client, create_checkin
from datetime import datetime, timedelta

def create_demo_data():
    print("Creating demo data...")
    
    # Initialize database
    init_db()
    
    # Create demo clients
    clients = [
        {
            'name': 'Sarah Johnson',
            'email': 'sarah@example.com',
            'goal': 'Muscle gain - target 135 lbs',
            'age': 28,
            'gender': 'female',
            'height': 65,
            'height_unit': 'inches',
            'activity_level': 'active',
            'target_weight': 135,
            'target_weight_unit': 'lbs',
            'dietary_restrictions': 'None'
        },
        {
            'name': 'Mike Chen',
            'email': 'mike@example.com',
            'goal': 'Fat loss - target 180 lbs',
            'age': 35,
            'gender': 'male',
            'height': 72,
            'height_unit': 'inches',
            'activity_level': 'moderate',
            'target_weight': 180,
            'target_weight_unit': 'lbs',
            'dietary_restrictions': 'None'
        },
        {
            'name': 'Emily Rodriguez',
            'email': 'emily@example.com',
            'goal': 'General fitness and health',
            'age': 42,
            'gender': 'female',
            'height': 64,
            'height_unit': 'inches',
            'activity_level': 'light',
            'target_weight': 140,
            'target_weight_unit': 'lbs',
            'dietary_restrictions': 'Vegetarian'
        }
    ]
    
    client_ids = []
    for client_data in clients:
        client_id = create_client(**client_data)
        client_ids.append(client_id)
        print(f"Created client: {client_data['name']} (ID: {client_id})")
    
    # Create demo check-ins for Sarah (muscle gain)
    sarah_checkins = [
        {
            'client_id': client_ids[0],
            'date': (datetime.now() - timedelta(days=28)).strftime('%Y-%m-%d'),
            'weight': 126.5,
            'weight_unit': 'lbs',
            'energy_level': 7,
            'sleep_quality': 7,
            'adherence': 85,
            'hunger_levels': 7,
            'notes': 'Starting the program. Excited to build muscle!',
            'analysis': 'Baseline check-in. Good starting point with solid adherence.'
        },
        {
            'client_id': client_ids[0],
            'date': (datetime.now() - timedelta(days=21)).strftime('%Y-%m-%d'),
            'weight': 127.2,
            'weight_unit': 'lbs',
            'energy_level': 8,
            'sleep_quality': 7,
            'adherence': 90,
            'hunger_levels': 8,
            'notes': 'Feeling stronger in the gym. Hitting protein targets.',
            'analysis': 'Great progress! Weight trending up as expected. Energy improving.'
        },
        {
            'client_id': client_ids[0],
            'date': (datetime.now() - timedelta(days=14)).strftime('%Y-%m-%d'),
            'weight': 128.1,
            'weight_unit': 'lbs',
            'energy_level': 8,
            'sleep_quality': 6,
            'adherence': 88,
            'hunger_levels': 8,
            'notes': 'Sleep was rough this week due to work stress.',
            'analysis': 'Continued progress. Monitor sleep quality - may need recovery adjustments.'
        },
        {
            'client_id': client_ids[0],
            'date': (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d'),
            'weight': 128.8,
            'weight_unit': 'lbs',
            'energy_level': 9,
            'sleep_quality': 8,
            'adherence': 92,
            'hunger_levels': 7,
            'notes': 'Best week yet! PRs on squats and bench press.',
            'analysis': 'Excellent progress! Strength gains and weight trending perfectly.'
        }
    ]
    
    # Create demo check-ins for Mike (fat loss)
    mike_checkins = [
        {
            'client_id': client_ids[1],
            'date': (datetime.now() - timedelta(days=28)).strftime('%Y-%m-%d'),
            'weight': 198.5,
            'weight_unit': 'lbs',
            'energy_level': 5,
            'sleep_quality': 6,
            'adherence': 70,
            'hunger_levels': 8,
            'notes': 'Starting point. Ready to make changes.',
            'analysis': 'Baseline established. Focus on building consistency.'
        },
        {
            'client_id': client_ids[1],
            'date': (datetime.now() - timedelta(days=21)).strftime('%Y-%m-%d'),
            'weight': 196.8,
            'weight_unit': 'lbs',
            'energy_level': 6,
            'sleep_quality': 6,
            'adherence': 75,
            'hunger_levels': 7,
            'notes': 'Getting used to the new routine. Some hunger in evenings.',
            'analysis': 'Good initial progress. Adherence improving. Consider evening snack.'
        },
        {
            'client_id': client_ids[1],
            'date': (datetime.now() - timedelta(days=14)).strftime('%Y-%m-%d'),
            'weight': 194.2,
            'weight_unit': 'lbs',
            'energy_level': 7,
            'sleep_quality': 7,
            'adherence': 80,
            'hunger_levels': 6,
            'notes': 'Feeling better! Energy is up.',
            'analysis': 'Excellent progress! Rate of loss is healthy. Energy improving.'
        },
        {
            'client_id': client_ids[1],
            'date': (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d'),
            'weight': 192.4,
            'weight_unit': 'lbs',
            'energy_level': 7,
            'sleep_quality': 6,
            'adherence': 85,
            'hunger_levels': 6,
            'notes': 'Great week! Had one cheat meal on Saturday. Workouts strong.',
            'analysis': 'Consistent progress. Adherence trending up. On track for goals.'
        }
    ]
    
    # Create demo check-ins for Emily (general fitness)
    emily_checkins = [
        {
            'client_id': client_ids[2],
            'date': (datetime.now() - timedelta(days=21)).strftime('%Y-%m-%d'),
            'weight': 152.0,
            'weight_unit': 'lbs',
            'energy_level': 6,
            'sleep_quality': 7,
            'adherence': 75,
            'hunger_levels': 5,
            'notes': 'Starting to exercise regularly again.',
            'analysis': 'Good baseline. Focus on building sustainable habits.'
        },
        {
            'client_id': client_ids[2],
            'date': (datetime.now() - timedelta(days=14)).strftime('%Y-%m-%d'),
            'weight': 150.5,
            'weight_unit': 'lbs',
            'energy_level': 7,
            'sleep_quality': 7,
            'adherence': 80,
            'hunger_levels': 5,
            'notes': 'Enjoying the vegetarian meal plan!',
            'analysis': 'Great progress! Adherence improving. Energy levels up.'
        },
        {
            'client_id': client_ids[2],
            'date': (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d'),
            'weight': 149.2,
            'weight_unit': 'lbs',
            'energy_level': 8,
            'sleep_quality': 8,
            'adherence': 85,
            'hunger_levels': 4,
            'notes': 'Feeling great! More energy throughout the day.',
            'analysis': 'Excellent progress! All metrics improving. Keep it up!'
        }
    ]
    
    all_checkins = sarah_checkins + mike_checkins + emily_checkins
    
    for checkin in all_checkins:
        checkin_id = create_checkin(checkin)
        print(f"Created check-in for client {checkin['client_id']} on {checkin['date']}")
    
    print("\n✅ Demo data created successfully!")
    print(f"Created {len(clients)} clients and {len(all_checkins)} check-ins")
    print("\nYou can now:")
    print("1. View clients and their check-in history")
    print("2. Generate meal plans and workout programs")
    print("3. View progress charts")
    print("4. Test the messaging system")

if __name__ == '__main__':
    create_demo_data()
