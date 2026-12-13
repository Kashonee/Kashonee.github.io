from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'dist' / 'panoramas'
output = root / 'previews'
output.mkdir(exist_ok=True)
faces = ['front', 'back', 'left', 'right', 'up', 'down']
for scene in ['exterior', 'lobby', 'classroom', 'corridor', 'office', 'lesson', 'garden', 'staff']:
    atlas = Image.new('RGB', (384 * 6, 384))
    for index, face in enumerate(faces):
        with Image.open(root / f'{scene}-{face}.webp') as image:
            atlas.paste(image.resize((384, 384), Image.Resampling.LANCZOS), (index * 384, 0))
    atlas.save(output / f'{scene}.webp', 'WEBP', quality=72, method=6)
