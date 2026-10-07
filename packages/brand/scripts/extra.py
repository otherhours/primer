from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parent.parent
for product in json.loads((root/'manifest.json').read_text())['products']:
    folder=root/'assets'/product
    base=Image.open(folder/'icon-256.png')
    # Preserve the deliberately simplified small PNGs in ICO entries.
    images=[Image.open(folder/f'icon-{size}.png') for size in [16,32,48,64,128]]
    base.save(folder/'favicon.ico', format='ICO', sizes=[(s,s) for s in [16,32,48,64,128,256]], append_images=images)
    base.resize((180,180),Image.Resampling.LANCZOS).save(folder/'apple-touch-icon.png')
