from datetime import datetime
import os

def generate_pdf_report(client, checkins):
    """Generate a simple text-based report (PDF generation requires additional libraries)"""
    
    report_dir = 'reports'
    os.makedirs(report_dir, exist_ok=True)
    
    filename = f"{report_dir}/{client['name'].replace(' ', '_')}_{datetime.now().strftime('%Y%m%d')}.txt"
    
    with open(filename, 'w') as f:
        f.write(f"PROGRESS REPORT\n")
        f.write(f"=" * 60 + "\n\n")
        f.write(f"Client: {client['name']}\n")
        f.write(f"Goal: {client.get('goal', 'N/A')}\n")
        f.write(f"Report Date: {datetime.now().strftime('%Y-%m-%d')}\n\n")
        
        f.write(f"CHECK-IN HISTORY\n")
        f.write(f"-" * 60 + "\n\n")
        
        for checkin in checkins[:10]:
            f.write(f"Date: {checkin['date']}\n")
            f.write(f"  Weight: {checkin.get('weight', 'N/A')} {checkin.get('weight_unit', 'lbs')}\n")
            if checkin.get('energy_level'):
                f.write(f"  Energy: {checkin['energy_level']}/10\n")
            if checkin.get('adherence'):
                f.write(f"  Adherence: {checkin['adherence']}%\n")
            if checkin.get('notes'):
                f.write(f"  Notes: {checkin['notes']}\n")
            f.write("\n")
        
        # Calculate progress
        if len(checkins) >= 2:
            first = checkins[-1]
            latest = checkins[0]
            weight_change = latest.get('weight', 0) - first.get('weight', 0)
            
            f.write(f"\nPROGRESS SUMMARY\n")
            f.write(f"-" * 60 + "\n")
            f.write(f"Total Weight Change: {weight_change:+.1f} {latest.get('weight_unit', 'lbs')}\n")
            f.write(f"Time Period: {first['date']} to {latest['date']}\n")
    
    return filename
