import os
import base64
from datetime import datetime

def save_progress_photo(client_id, photo_data, checkin_date):
    """Save a progress photo for a client"""
    
    photo_dir = f'data/photos/{client_id}'
    os.makedirs(photo_dir, exist_ok=True)
    
    # Generate filename
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f"{photo_dir}/{checkin_date}_{timestamp}.jpg"
    
    # If photo_data is base64, decode it
    if isinstance(photo_data, str) and photo_data.startswith('data:image'):
        # Remove data URL prefix
        photo_data = photo_data.split(',')[1]
        photo_bytes = base64.b64decode(photo_data)
    else:
        photo_bytes = photo_data
    
    with open(filename, 'wb') as f:
        f.write(photo_bytes)
    
    return filename

def get_client_photos(client_id):
    """Get all photos for a client"""
    photo_dir = f'data/photos/{client_id}'
    
    if not os.path.exists(photo_dir):
        return []
    
    photos = []
    for filename in os.listdir(photo_dir):
        if filename.endswith(('.jpg', '.jpeg', '.png')):
            photos.append({
                'filename': filename,
                'path': f'/photos/{client_id}/{filename}',
                'date': filename.split('_')[0]
            })
    
    return sorted(photos, key=lambda x: x['date'], reverse=True)
