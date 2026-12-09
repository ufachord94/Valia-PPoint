# Descarrega el relleu real (teselles Terrarium, AWS Open Data) del Vallès Oriental i el Montseny
# i el desa com a heightmap 16 bits + metadades. Ús: python3 tools/dem/fetch_dem.py
import math, io, json, urllib.request, sys
from PIL import Image
import numpy as np
Z = 12
W, E, S, N = 2.02, 2.68, 41.49, 41.86   # caixa del Vallès Oriental + Montseny
def tile(lon, lat):
    n = 2 ** Z; x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y
x0, y0 = tile(W, N); x1, y1 = tile(E, S)
tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png"
        a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=30).read())).convert('RGB'), np.float32)
        h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = h
        sys.stdout.write('.'); sys.stdout.flush()
# retalla a la caixa exacta
px0, py0 = int((x0 - tx0) * 256), int((y0 - ty0) * 256)
px1, py1 = int((x1 - tx0) * 256), int((y1 - ty0) * 256)
h = np.clip(mos[py0:py1, px0:px1], 0, None)
lo, hi = float(h.min()), float(h.max())
Image.fromarray(((h - lo) / (hi - lo) * 65535).astype(np.uint16)).save('assets/terreny/heightmap.png')
meta = dict(W=W, E=E, S=S, N=N, zoom=Z, width=h.shape[1], height=h.shape[0], hmin=lo, hmax=hi,
            metres_x=(E - W) * 111320 * math.cos(math.radians((N + S) / 2)), metres_y=(N - S) * 110574,
            font="Terrain Tiles (Mapzen / AWS Open Data): SRTM, EU-DEM i altres; atribució obligatòria")
json.dump(meta, open('assets/terreny/heightmap.json', 'w'), indent=1)
print('\n', meta)
