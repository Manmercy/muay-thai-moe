import numpy as np, cv2, subprocess, sys, math, json
from PIL import Image, ImageFont, ImageDraw

W, H, FPS = 1920, 1080, 30
OFF = 10.15                       # song offset (s)
SONG_BEATS = [10.15, 10.59, 11.01, 11.42, 11.84, 12.28, 12.7, 13.12, 13.54, 13.96, 14.4, 14.81, 15.23, 15.67, 16.09, 16.51, 16.93, 17.35, 17.76, 18.2, 18.62, 19.04, 19.46, 19.88, 20.29, 20.74, 21.15, 21.57, 21.99, 22.41, 22.83, 23.24, 23.66, 24.1, 24.54, 24.96, 25.38, 25.8, 26.22, 26.63, 27.07, 27.49, 27.91, 28.33, 28.75, 29.17, 29.59]
B = [b - OFF for b in SONG_BEATS]
D1, D2, TOTAL = 17.22 - OFF, 24.03 - OFF, 29.85 - OFF
A = '/home/claude/muay-thai-moe/a/'
FB = 'package/files/kanit-latin-900-normal.woff' if False else '/home/claude/promo/package/files/kanit-latin-900-normal.woff'
rng = np.random.default_rng(5)

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def eo(t): t = clamp(t); return 1 - (1 - t) ** 3
def eexp(t): t = clamp(t); return 1 - 2 ** (-10 * t) if t < 1 else 1.0
def eio(t): t = clamp(t); return 3 * t * t - 2 * t * t * t
def eback(t, s=1.6): t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1
bgr = lambda c: np.array((c[2], c[1], c[0]), np.float32)

DARK = bgr((10, 8, 14)); WHITE = bgr((250, 248, 242)); GOLD = bgr((255, 196, 80)); ORANGE = bgr((255, 122, 40))
# order on the map: north -> northeast -> central -> south
G = [
 dict(img='baibua_fight_happy.webp', c1=bgr((236, 72, 128)), c2=bgr((255, 205, 225)), city=(98.98, 18.79), pose='kick'),
 dict(img='tabtim_fight_happy.webp', c1=bgr((200, 36, 52)), c2=bgr((255, 150, 50)), city=(102.10, 14.97), pose='knee'),
 dict(img='alicia_fight_happy.webp', c1=bgr((40, 128, 230)), c2=bgr((215, 235, 255)), city=(100.62, 14.80), pose='punch'),
 dict(img='chaba_fight_happy.webp', c1=bgr((22, 196, 128)), c2=bgr((20, 40, 34)), city=(98.39, 7.88), pose='elbow'),
]
MIX = [g['c1'] for g in G]

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def screen(cell, ang):
    a = math.radians(ang); u = XX * math.cos(a) + YY * math.sin(a); v = -XX * math.sin(a) + YY * math.cos(a)
    return ((np.cos(u * 2 * np.pi / cell) + np.cos(v * 2 * np.pi / cell)) / 4 + 0.5).astype(np.float32)
SCR = screen(12, 45); SCR_S = screen(7, 20)
def halftone(i, scr=SCR): return scr > 1 - i
VIG = (1 - 0.45 * np.clip(((XX - W / 2) / W) ** 2 * 2.2 + ((YY - H / 2) / H) ** 2 * 1.6, 0, 1))[..., None].astype(np.float32)
SCAN = np.ones((H, 1, 1), np.float32); SCAN[::3] = 0.93

# ---------------- assets: portraits ----------------
U = 1.5
FACE = {'baibua': (538, 205), 'tabtim': (505, 185), 'chaba': (540, 168), 'alicia': (560, 205)}
for g in G:
    im = np.array(Image.open(A + g['img']).convert('RGBA'))[:1080].astype(np.float32)[..., [2, 1, 0, 3]]
    im[..., :3] *= im[..., 3:4] / 255                      # premultiplied: clean edges
    im = cv2.resize(im, None, fx=U, fy=U, interpolation=cv2.INTER_LANCZOS4)
    bl = cv2.GaussianBlur(im, (0, 0), 2.2)
    im = np.clip(im * 1.7 - bl * 0.7, 0, 255); im[..., :3] = np.minimum(im[..., :3], im[..., 3:4])
    g['im'] = im; g['face'] = g['eyes'] = FACE[g['img'].split('_')[0]]

# canva silhouettes (2x2 sheet)
_s = cv2.imread('sil.png', 0)
SIL = {}
for n_, (r_, c_) in dict(kick=(0, 0), knee=(0, 1), punch=(1, 0), elbow=(1, 1)).items():
    q = _s[r_ * 2048 + 12:(r_ + 1) * 2048 - 12, c_ * 2048 + 12:(c_ + 1) * 2048 - 12]
    a = np.clip((190. - q) / 110, 0, 1).astype(np.float32)
    ys, xs = np.where(a > .5); a = a[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]
    SIL[n_] = np.pad(a, 4)

# ---------------- map ----------------
geo = json.load(open('/home/claude/promo/thailand.json'))
LON0, LON1, LAT0, LAT1 = 97.2, 105.8, 5.5, 20.6
MK = 960 / (LAT1 - LAT0); MCOS = math.cos(math.radians(13))
MW = (LON1 - LON0) * MK * MCOS; MX0 = 1360 - MW / 2; MY0 = 60
def proj(lon, lat): return (MX0 + (lon - LON0) * MK * MCOS, MY0 + (LAT1 - lat) * MK)
POLYS = [np.array([proj(*p) for p in poly[0]], np.float32) for poly in geo['coordinates']]
ROUTE_LL = [(98.98, 18.79), (99.8, 17.9), (100.6, 16.9), (101.6, 15.9), (102.10, 14.97), (101.5, 14.9), (100.62, 14.80),
            (100.4, 13.6), (99.9, 12.6), (99.5, 11.3), (99.1, 10.1), (98.7, 8.9), (98.39, 7.88)]
ROUTE = np.array([proj(*p) for p in ROUTE_LL], np.float32)
STOPS = [0, 4, 6, 12]  # route idx of the 4 cities
seg = np.hypot(*np.diff(ROUTE, axis=0).T); CUM = np.concatenate([[0], np.cumsum(seg)])
def route_point(d):
    d = clamp(d, 0, CUM[-1]); i = min(len(seg) - 1, np.searchsorted(CUM, d) - 1); i = max(0, i)
    f = (d - CUM[i]) / seg[i]; return ROUTE[i] + (ROUTE[i + 1] - ROUTE[i]) * f, i
MAPMASK = np.zeros((H, W), np.uint8)
for p in POLYS: cv2.fillPoly(MAPMASK, [p.astype(np.int32)], 1)
MAPMASK = MAPMASK.astype(bool)

# ---------------- drawing helpers ----------------
def comp_rgba(dst, lay):
    a = lay[..., 3:4] / 255; dst *= (1 - a); dst += lay[..., :3] * a

def glow_add(dst, layer, k=1.0, r=7):
    sm = cv2.resize(layer, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(sm, (0, 0), r)
    dst += cv2.resize(sm, (W, H)) * 1.6 * k + layer

def motion_blur(img, L, ang):
    L = int(L)
    if L < 3: return img
    k = np.zeros((L, L), np.float32); c = L // 2
    dx, dy = math.cos(ang), math.sin(ang)
    for i in range(L):
        x = int(round(c + (i - c) * dx)); y = int(round(c + (i - c) * dy))
        if 0 <= x < L and 0 <= y < L: k[y, x] = 1
    k /= k.sum()
    sm = cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    kk = cv2.resize(k, (max(3, L // 2 | 1), max(3, L // 2 | 1)), interpolation=cv2.INTER_AREA); kk /= kk.sum()
    sm = cv2.filter2D(sm, -1, kk)
    return cv2.resize(sm, (W, H), interpolation=cv2.INTER_LINEAR)

def rgb_split(img, d):
    d = int(d)
    if d == 0: return img
    out = img.copy(); out[:, :, 2] = np.roll(img[:, :, 2], d, 1); out[:, :, 0] = np.roll(img[:, :, 0], -d, 1); return out

def slices(img, seed, n=8, mx=80):
    r = np.random.default_rng(seed); out = img.copy()
    for _ in range(n):
        y = r.integers(0, H - 40); h = r.integers(6, 90); s = int(r.integers(-mx, mx))
        out[y:y + h] = np.roll(img[y:y + h], s, 1)
    return out

def diamond(img, cx, cy, s, col, th=-1, petals=True):
    pts = np.array([[cx, cy - s], [cx + s, cy], [cx, cy + s], [cx - s, cy]], np.int32)
    if th > 0: cv2.polylines(img, [pts], True, col, th, cv2.LINE_AA)
    else: cv2.fillPoly(img, [pts], col, cv2.LINE_AA)
    if petals:
        cv2.circle(img, (int(cx), int(cy)), max(2, int(s * 0.25)), col, -1 if th < 0 else max(2, th), cv2.LINE_AA)
        for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)):
            cv2.circle(img, (int(cx + dx * s * 1.45), int(cy + dy * s * 1.45)), max(2, int(s * 0.17)), col, -1, cv2.LINE_AA)

def prajam(img, cx, cy, s, col, th, rot=0.0, prog=1.0):
    """four-petal prajam-yam flower outline (Thai motif)"""
    for k in range(4):
        if k / 4 > prog: break
        a = rot + k * math.pi / 2
        pts = []
        for i in range(25):
            u = i / 24
            r = s * (0.25 + 0.75 * math.sin(u * math.pi) ** 0.8)
            ang = a + (u - 0.5) * math.pi / 2 * 0.95
            pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
        cv2.polylines(img, [np.array(pts, np.int32)], False, col, th, cv2.LINE_AA)
    cv2.circle(img, (int(cx), int(cy)), int(s * 0.18), col, th, cv2.LINE_AA)
    pts = [(cx + s * 1.18 * math.cos(rot + math.pi / 4 + k * math.pi / 2), cy + s * 1.18 * math.sin(rot + math.pi / 4 + k * math.pi / 2)) for k in range(4)]
    cv2.polylines(img, [np.array(pts, np.int32)], True, col, max(2, th // 2), cv2.LINE_AA)

def kranok_leaf(s, flip=1):
    """flame-shaped Thai kranok leaf polygon, base at (0,0) pointing up"""
    pts = []
    for i in range(30):
        u = i / 29
        x = s * (0.5 - 0.5 * math.cos(u * math.pi)) * 0.55
        y = -s * u
        x += s * 0.28 * math.sin(u * math.pi * 1.3) * u
        pts.append((x * flip, y))
    tip = pts[-1]
    for i in range(12):
        a = math.pi / 2 + i / 11 * math.pi * 1.3
        pts.append((tip[0] + flip * s * 0.12 * math.cos(a) - flip * s * 0.12, tip[1] + s * 0.12 * math.sin(a) + s * 0.12))
    for i in range(30):
        u = 1 - i / 29
        x = s * 0.55 - s * 0.35 * u ** 1.4 + s * 0.2 * math.sin(u * math.pi) * u
        pts.append((x * flip, -s * u * 0.85))
    return np.array(pts, np.float32)
LEAF = {k: kranok_leaf(1.0, k) for k in (1, -1)}

def ogee(w, h):
    """Thai lotus-petal / kruai-choeng outline: wide foot, S-curve, needle tip; base centre at (0,0)"""
    v = np.linspace(0, 1, 40)
    half = w / 2 * ((1 - v) ** 1.35 * 0.72 + 0.42 * np.sin(np.pi * np.clip(v * 1.25, 0, 1)) * (1 - v) ** 0.8 + 0.28 * (1 - v) ** 4)
    return np.vstack([np.c_[-half, -v * h], np.c_[half, -v * h][::-1]]).astype(np.float32)

def kranok_band(img, y, t, col, s=70, speed=120, th=-1):
    """kruai-choeng frieze: nested pointed petals with small ones between"""
    step = s * 1.3; dark = tuple(c * 0.12 for c in DARK.tolist())
    n = int(W / step) + 4; x0 = -((t * speed) % step) - step
    def petal(x, w, h, c, dy=0.0, k=-1):
        p = ((ogee(w, h) + np.array([x, y - dy], np.float32)) * 16).astype(np.int32)
        if k < 0: cv2.fillPoly(img, [p], c, cv2.LINE_AA, 4)
        else: cv2.polylines(img, [p], True, c, k, cv2.LINE_AA, 4)
    for i in range(n):
        petal(x0 + (i + .5) * step, s * .62, s * .95, col, k=-1 if th < 0 else th)
        if th < 0: petal(x0 + (i + .5) * step, s * .32, s * .5, dark)
    for i in range(n):
        x = x0 + i * step
        if th < 0:
            petal(x, s * 1.16, s * 1.75, dark); petal(x, s * 1.02, s * 1.55, col); petal(x, s * .74, s * 1.12, dark)
            petal(x, s * .5, s * .78, col); petal(x, s * .2, s * .36, dark)
        else:
            for k in (1.02, .66, .3): petal(x, s * k, s * k * 1.55, col, k=th)
        cv2.circle(img, (int(x), int(y - s * 1.72)), max(2, int(s * .05)), col, -1, cv2.LINE_AA)
    cv2.rectangle(img, (0, int(y)), (W, int(y + s * .12)), col, -1)
    for i in range(n * 3):
        cv2.circle(img, (int(x0 + i * step / 3), int(y + s * .27)), max(2, int(s * .07)), col, -1, cv2.LINE_AA)
    cv2.rectangle(img, (0, int(y + s * .4)), (W, int(y + s * .46)), col, -1)

def tick_ring(img, cx, cy, r, a0, a1, rot, col, th=4):
    cv2.ellipse(img, (int(cx), int(cy)), (int(r), int(r)), 0, a0, a1, col, th, cv2.LINE_AA)
    for k in range(int(a0), int(a1), 4):
        a = math.radians(k + rot % 4); L = 34 if (k // 4) % 6 == 0 else 14
        cv2.line(img, (int(cx + r * math.cos(a)), int(cy + r * math.sin(a))), (int(cx + (r - L) * math.cos(a)), int(cy + (r - L) * math.sin(a))), col, 2, cv2.LINE_AA)

def sunburst(f, col, cx, cy, n=26, rot=0.0, k=0.8):
    ang = (np.arctan2(YY - cy, XX - cx) + rot) % (2 * np.pi)
    ray = ((ang / (2 * np.pi) * n) % 1) < 0.5
    inten = np.clip(np.hypot(XX - cx, YY - cy) / 1400, 0, 1).astype(np.float32) * k
    f[ray & halftone(inten)] = col

def bracket(img, x, y, w, h, L, col, th=4):
    x, y, w, h = int(x), int(y), int(w), int(h)
    for (px, py, dx, dy) in ((x, y, 1, 1), (x + w, y, -1, 1), (x, y + h, 1, -1), (x + w, y + h, -1, -1)):
        cv2.line(img, (px, py), (px + dx * L, py), col, th, cv2.LINE_AA); cv2.line(img, (px, py), (px, py + dy * L), col, th, cv2.LINE_AA)

# ---------------- muay thai pose silhouettes ----------------
POSES = {  # head, neck, hip, (elbowL,handL), (elbowR,handR), (kneeL,footL), (kneeR,footR)
 'kick':  dict(h=(78, 42), n=(86, 76), p=(92, 152), a=((74, 100), (98, 72)), b=((120, 96), (112, 64)), l=((82, 214), (74, 286)), r=((146, 132), (212, 96))),
 'knee':  dict(h=(108, 44), n=(104, 78), p=(98, 156), a=((140, 84), (160, 64)), b=((136, 100), (162, 78)), l=((94, 218), (92, 288)), r=((150, 132), (138, 204))),
 'punch': dict(h=(112, 44), n=(108, 78), p=(96, 156), a=((150, 74), (200, 70)), b=((104, 102), (122, 74)), l=((64, 214), (44, 288)), r=((132, 212), (154, 288))),
 'elbow': dict(h=(104, 46), n=(100, 80), p=(96, 158), a=((156, 58), (116, 50)), b=((80, 104), (96, 80)), l=((78, 218), (62, 288)), r=((126, 216), (142, 288))),
 'teep':  dict(h=(76, 44), n=(82, 78), p=(96, 156), a=((70, 102), (92, 76)), b=((106, 96), (118, 70)), l=((86, 216), (80, 288)), r=((152, 166), (210, 150))),
}
def draw_pose(img, pose, cx, cy, s, col, flip=1, band=None, th_scale=1.0):
    """s*270 = silhouette height in px; band = coloured rim light behind"""
    m = SIL[pose]; h, w = m.shape; k = s * 270 / h
    sm = cv2.resize(m, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR)
    if flip < 0: sm = sm[:, ::-1]
    def put(dx, dy, c):
        x, y = int(cx - sm.shape[1] / 2 + dx), int(cy - sm.shape[0] / 2 + dy)
        x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + sm.shape[1]), min(H, y + sm.shape[0])
        if x0 >= x1 or y0 >= y1: return
        a = sm[y0 - y:y1 - y, x0 - x:x1 - x, None]; r = img[y0:y1, x0:x1]
        r[:] = r * (1 - a) + np.array(c, np.float32) * a
    if band is not None: put(-3.2 * s * flip, -2.4 * s, band)
    put(0, 0, col)

def pose_echo(f, pose, cx, cy, s, cols, t, flip=1, band=None, dx=-40):
    for i, c in enumerate(cols[:-1]):
        draw_pose(f, pose, cx + dx * (len(cols) - 1 - i) * flip * (0.6 + 0.4 * math.sin(t * 9)), cy, s, c.tolist() if hasattr(c, 'tolist') else c, flip)
    draw_pose(f, pose, cx, cy, s, cols[-1].tolist() if hasattr(cols[-1], 'tolist') else cols[-1], flip, band=band)

# ---------------- glimpse of a character ----------------
def glimpse(f, g, focus, scale, rot, cpos, t, dur, drift=(0, 0), mask=None, blur_dir=None):
    """warp character so source point `focus` lands at screen `cpos` moving by drift; motion blur at entry"""
    p = eexp(t / dur)
    cx = cpos[0] + drift[0] * p; cy = cpos[1] + drift[1] * p
    sc = scale * (1 + 0.06 * p)
    fx, fy = focus[0] * U, focus[1] * U
    M = cv2.getRotationMatrix2D((float(fx), float(fy)), rot + 2.5 * p, sc / U)
    M[0, 2] += cx - fx; M[1, 2] += cy - fy
    lay = cv2.warpAffine(g['im'], M, (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    speed = math.hypot(*drift) * (1 - p) * 0.25
    if speed > 3: lay = motion_blur(lay, min(45, speed), math.atan2(drift[1], drift[0]))
    if mask is not None: lay *= mask[..., None]
    f *= 1 - lay[..., 3:4] / 255; f += lay[..., :3]

