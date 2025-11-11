"""
Script to generate PWA icons
Run this to create all required icon sizes
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, output_path):
    """Create a simple app icon"""
    # Create image with gradient background
    img = Image.new('RGB', (size, size), color='white')
    draw = ImageDraw.Draw(img)
    
    # Draw gradient background (purple)
    for y in range(size):
        r = int(102 + (118 - 102) * y / size)
        g = int(126 + (75 - 126) * y / size)
        b = int(234 + (162 - 234) * y / size)
        draw.line([(0, y), (size, y)], fill=(r, g, b))
    
    # Draw icon content (dumbbell emoji or text)
    try:
        # Try to use a font
        font_size = int(size * 0.5)
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()
    
    # Draw text
    text = "🏋️"
    
    # Get text size
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Center text
    x = (size - text_width) // 2
    y = (size - text_height) // 2
    
    draw.text((x, y), text, fill='white', font=font)
    
    # Save
    img.save(output_path, 'PNG')
    print(f"Created: {output_path}")

def main():
    """Generate all icon sizes"""
    # Create icons directory
    icons_dir = 'static/icons'
    os.makedirs(icons_dir, exist_ok=True)
    
    # Icon sizes needed for PWA
    sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    
    for size in sizes:
        output_path = os.path.join(icons_dir, f'icon-{size}x{size}.png')
        create_icon(size, output_path)
    
    # Create additional icons for shortcuts
    create_icon(96, os.path.join(icons_dir, 'checkin-96x96.png'))
    create_icon(96, os.path.join(icons_dir, 'habits-96x96.png'))
    create_icon(96, os.path.join(icons_dir, 'analytics-96x96.png'))
    create_icon(72, os.path.join(icons_dir, 'badge-72x72.png'))
    
    print("\n✅ All PWA icons created successfully!")
    print(f"📁 Icons saved to: {icons_dir}/")
    print("\n💡 Tip: Replace these with custom designed icons for better branding")

if __name__ == '__main__':
    main()
