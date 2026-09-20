"""生成应用图标源图（1024x1024 PNG）。

跑一次 `python scripts/make-icon.py`，产物 scripts/icon-source.png
交给 `npx tauri icon` 生成各平台所需的整套尺寸（.ico / .png / .icns）。

设计：抹茶绿渐变圆角方块 + 白色茶叶。
配色直接取自 index.html 里的 --primary / --primary-dark，保持一套视觉语言。

之所以不用仓库里现成的 图标/green.ico —— 那是单张 184x229 的非正方形图，
不是标准 Windows 图标集，缩到 16x16 会糊成一团。
"""

import math
from PIL import Image, ImageDraw

OUT = "scripts/icon-source.png"

S = 1024        # 输出边长
SS = 4          # 超采样倍数，用来做抗锯齿
W = S * SS

# 与 index.html 的 --primary / --primary-dark 一致
PRIMARY = (102, 187, 106)       # #66bb6a
PRIMARY_DARK = (67, 160, 71)    # #43a047
DEEP = (44, 122, 56)            # 渐变收尾再压深一档


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


# ---------- 1. 竖直渐变底 ----------
strip = Image.new("RGB", (1, W))
for y in range(W):
    t = y / (W - 1)
    if t < 0.55:
        c = lerp(PRIMARY, PRIMARY_DARK, t / 0.55)
    else:
        c = lerp(PRIMARY_DARK, DEEP, (t - 0.55) / 0.45)
    strip.putpixel((0, y), c)
bg = strip.resize((W, W))

# ---------- 2. 圆角遮罩 ----------
mask = Image.new("L", (W, W), 0)
ImageDraw.Draw(mask).rounded_rectangle(
    [0, 0, W - 1, W - 1], radius=round(W * 0.225), fill=255
)

img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
img.paste(bg, (0, 0), mask)


# ---------- 3. 白色茶叶 ----------
def lens(r, d, steps=360):
    """两个半径 r、圆心相距 d 的圆的交集，即透镜形。d=r 时轮廓最像叶片。"""
    ca, cb = -d / 2, d / 2
    theta = math.acos((d / 2) / r)
    pts = []
    for i in range(steps + 1):          # 右半弧
        a = theta - 2 * theta * i / steps
        pts.append((ca + r * math.cos(a), r * math.sin(a)))
    for i in range(steps + 1):          # 左半弧
        a = (math.pi + theta) - 2 * theta * i / steps
        pts.append((cb + r * math.cos(a), r * math.sin(a)))
    return pts


LEAF_SPAN = 0.62        # 叶片长轴占图标边长的比例
r = 1.0
d = r
raw = lens(r, d)

# d=r 时，长轴（x 方向）长度是 r，短轴（y 方向）是 sqrt(3)*r ≈ 1.732r。
# 让它竖着放进 LEAF_SPAN 的方框里，再逆时针转 45° 变成斜向叶。
half_h = math.sqrt(3) / 2 * r
scale = (LEAF_SPAN * W) / (2 * half_h)

ang = math.radians(-45)
cos_a, sin_a = math.cos(ang), math.sin(ang)
cx, cy = W / 2, W / 2
leaf_pts = []
for px, py in raw:
    sx, sy = px * scale, py * scale
    leaf_pts.append((cx + sx * cos_a - sy * sin_a,
                     cy + sx * sin_a + sy * cos_a))

layer = Image.new("RGBA", (W, W), (0, 0, 0, 0))
ld = ImageDraw.Draw(layer)
ld.polygon(leaf_pts, fill=(255, 255, 255, 255))

# 主叶脉：不画白线，而是用透出的绿色，叶片才有「叶子」而不是「水滴」的辨识度。
# 两端点取长轴上内缩 12% 的位置，透镜是凸的，线段必定落在叶内。
tip = (r / 2) * 0.88 * scale
vein = []
for tx in (tip, -tip):
    sx, sy = tx, 0
    vein.append((cx + sx * cos_a - sy * sin_a,
                 cy + sx * sin_a + sy * cos_a))
ld.line(vein, fill=(58, 140, 66, 165), width=round(W * 0.017))

img.alpha_composite(layer)

# ---------- 4. 输出 ----------
img.resize((S, S), Image.LANCZOS).save(OUT)
print(f"[OK] {OUT} ({S}x{S})")
