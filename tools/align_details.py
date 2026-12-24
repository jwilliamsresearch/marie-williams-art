"""Align Marie's two close-up photographs (image2, image3) to the whole river painting (image1).

Writes feathered WebP layers for the scroll zoom, plus their position in the painting's pixel space.
Broad colour is matched to the whole-painting photo so the zoom doesn't shift hue; originals are untouched.
Run: uv run --no-project --with opencv-python-headless --with numpy --with pillow python tools/align_details.py
"""
import json
from pathlib import Path
import cv2, numpy as np
from PIL import Image

R = Path(__file__).resolve().parent.parent
OUT = R / "public/river"; OUT.mkdir(parents=True, exist_ok=True)
a = cv2.imread(str(R / "src/assets/work/image1.jpg")); H, W = a.shape[:2]
sift = cv2.SIFT_create(12000)
ka, da = sift.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), None)
meta = {"w": W, "h": H, "details": []}
for n, s, Z in ((2, .5, 3.4), (3, .25, 2.9)):
    b = cv2.imread(str(R / f"src/assets/work/image{n}.jpg")); h, w = b.shape[:2]
    g = cv2.cvtColor(cv2.resize(b, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    kb, db = sift.detectAndCompute(g, None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(db, da, k=2) if p.distance < .75 * q.distance]
    src = np.float32([kb[p.queryIdx].pt for p in m]) / s
    dst = np.float32([ka[p.trainIdx].pt for p in m])
    M, inl = cv2.findHomography(src, dst, cv2.RANSAC, 5)
    c = cv2.perspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]).reshape(-1, 1, 2), M).reshape(-1, 2)
    x0, y0 = np.floor(c.min(0)).clip(0); x1, y1 = np.ceil(c.max(0)); x1, y1 = min(x1, W), min(y1, H)
    T = np.array([[Z, 0, -x0 * Z], [0, Z, -y0 * Z], [0, 0, 1]])
    size = (int((x1 - x0) * Z), int((y1 - y0) * Z))
    d = cv2.warpPerspective(b, T @ M, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    mask = cv2.warpPerspective(np.full((h, w), 255, np.uint8), T @ M, size)
    base = cv2.resize(a[int(y0):int(y1), int(x0):int(x1)], size, interpolation=cv2.INTER_CUBIC).astype(np.float32)
    k = (0, 0); sg = 60
    d = np.clip(d + cv2.GaussianBlur(base, k, sg) - cv2.GaussianBlur(d, k, sg), 0, 255)
    mask = cv2.copyMakeBorder(mask, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    dist = cv2.distanceTransform((mask > 250).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
    al = np.clip(dist / 130, 0, 1); al = al * al * (3 - 2 * al) * 255
    rgba = np.dstack([d[..., ::-1], al]).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(OUT / f"detail-{n}.webp", quality=86, method=6)
    meta["details"].append({"src": f"/river/detail-{n}.webp", "x": float(x0), "y": float(y0), "w": float(x1 - x0), "h": float(y1 - y0)})
    print(n, int(inl.sum()), "of", len(m), size)
Image.fromarray(a[..., ::-1]).save(OUT / "whole.webp", quality=88, method=6)
(R / "src/data/river.json").write_text(json.dumps(meta, indent=2) + "\n")
