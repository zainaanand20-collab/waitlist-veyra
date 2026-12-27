"""
Offline Snell's-law (IOR = 1.48) convex squircle-dome normal map baker.
Produces one tiny shared ~4 KB PNG sprite (`public/assets/glass/squircle_normal_128.png`)
consumed by the single global SVG `<filter>` in RootLayout — eliminating V2's
per-component CPU SDF loops, `canvas.toBlob()`, and 3-pass RGB compositor stalls.
"""
import math
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "assets" / "glass" / "squircle_normal_128.png"
SIZE = 128
HALF = SIZE / 2.0
RADIUS = 48.0  # squircle corner ratio (~0.75 of half-side)
BEVEL = 22.0   # rim band width in sprite px
IOR = 1.48


def sd_rounded_box(px: float, py: float, hw: float, hh: float, r: float) -> float:
    qx = abs(px) - hw + r
    qy = abs(py) - hh + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def bend_from_depth(x: float) -> float:
    u = 1.0 - min(1.0, max(0.0, x))
    denom = math.pow(max(1e-6, 1.0 - u ** 4), 0.75)
    theta_i = math.atan(min((u ** 3) / denom, 8.0))
    sin_t = math.sin(theta_i) / IOR
    if sin_t >= 1.0:
        return math.sin(theta_i)
    return math.sin(theta_i - math.asin(sin_t))


def main() -> None:
    n = int(math.ceil(BEVEL))
    phi = [0.0] * (n + 1)
    for d in range(1, n + 1):
        phi[d] = phi[d - 1] + bend_from_depth(d / n)

    def sample_phi(depth: float) -> float:
        if depth <= 0:
            return phi[0]
        if depth >= n:
            return phi[n]
        i = int(depth)
        f = depth - i
        return phi[i] * (1.0 - f) + phi[i + 1] * f

    field = [[0.0] * SIZE for _ in range(SIZE)]
    dists = [[0.0] * SIZE for _ in range(SIZE)]
    for y in range(SIZE):
        py = y - HALF + 0.5
        for x in range(SIZE):
            px = x - HALF + 0.5
            d = sd_rounded_box(px, py, HALF - 1.0, HALF - 1.0, RADIUS)
            dists[y][x] = d
            if d <= 0.0:
                field[y][x] = sample_phi(min(BEVEL, -d))

    img = Image.new("RGBA", (SIZE, SIZE), (128, 128, 128, 0))
    px_out = img.load()
    gain = 1.35
    for y in range(SIZE):
        y0 = max(0, y - 1)
        y1 = min(SIZE - 1, y + 1)
        for x in range(SIZE):
            if dists[y][x] > 0.0:
                px_out[x, y] = (128, 128, 128, 0)
                continue
            x0 = max(0, x - 1)
            x1 = min(SIZE - 1, x + 1)
            dx = max(-1.0, min(1.0, ((field[y][x1] - field[y][x0]) / max(1, x1 - x0)) * gain))
            dy = max(-1.0, min(1.0, ((field[y1][x] - field[y0][x]) / max(1, y1 - y0)) * gain))
            # B channel stores subtle dome curvature intensity for optional shader reuse
            edge = max(0.0, min(1.0, 1.0 - min(BEVEL, -dists[y][x]) / BEVEL))
            b = int(round(128 + edge * 127))
            px_out[x, y] = (
                int(round(128 + dx * 127)),
                int(round(128 + dy * 127)),
                b,
                255,
            )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, format="PNG", optimize=True)
    print(f"BAKED {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
