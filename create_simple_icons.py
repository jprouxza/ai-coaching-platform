"""
Simple script to create placeholder PWA icons using base64 encoded SVG
"""

import os
import base64

def create_svg_icon(size):
    """Create an SVG icon"""
    svg = f'''<svg width="{size}" height="{size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="{size}" height="{size}" fill="url(#grad)" rx="20"/>
  <text x="50%" y="50%" font-size="{size//2}" text-anchor="middle" dy=".35em" fill="white">🏋️</text>
</svg>'''
    return svg

def save_svg_as_png_placeholder(size, output_path):
    """Save SVG as a file (browsers will render it)"""
    svg_content = create_svg_icon(size)
    
    # For now, just create a simple HTML file that shows the icon
    # In production, you'd use a proper SVG to PNG converter
    with open(output_path.replace('.png', '.svg'), 'w', encoding='utf-8') as f:
        f.write(svg_content)
    
    print(f"Created SVG: {output_path.replace('.png', '.svg')}")

def main():
    """Generate all icon sizes"""
    # Create icons directory
    icons_dir = 'static/icons'
    os.makedirs(icons_dir, exist_ok=True)
    
    # Icon sizes needed for PWA
    sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    
    print("Creating SVG icons (use these temporarily)...")
    print("For production, convert these SVGs to PNG using an online tool\n")
    
    for size in sizes:
        output_path = os.path.join(icons_dir, f'icon-{size}x{size}.png')
        save_svg_as_png_placeholder(size, output_path)
    
    # Create additional icons
    save_svg_as_png_placeholder(96, os.path.join(icons_dir, 'checkin-96x96.png'))
    save_svg_as_png_placeholder(96, os.path.join(icons_dir, 'habits-96x96.png'))
    save_svg_as_png_placeholder(96, os.path.join(icons_dir, 'analytics-96x96.png'))
    save_svg_as_png_placeholder(72, os.path.join(icons_dir, 'badge-72x72.png'))
    
    print("\n✅ SVG icons created!")
    print(f"📁 Icons saved to: {icons_dir}/")
    print("\n💡 Next steps:")
    print("1. Convert SVGs to PNG using: https://svgtopng.com/")
    print("2. Or install Pillow: pip install Pillow")
    print("3. Then run create_pwa_icons.py")

if __name__ == '__main__':
    main()
