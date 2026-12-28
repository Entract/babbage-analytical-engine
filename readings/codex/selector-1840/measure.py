"""Falsifiable measurements from the eleven spring 1840 study views.

Only this optional measurement step reads photographs. Nothing is rasterised or
exported. All coordinates refer to the displayed JPEG with EXIF orientation
applied. Run with --check to repeat the measurement on the source bytes.
"""
from __future__ import annotations

import argparse
from hashlib import sha256
import json
from math import atan2, degrees, dist, pi
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.optimize import least_squares
from scipy.signal import find_peaks

HERE = Path(__file__).resolve().parent
REFERENCE = HERE / "drawing.json"
# The Babbage Papers at the Science Museum, London, museum export 9 April 2025.
# Identifiers and credits in spring.md. Retain the digests even without a manifest.
FILES = {
    "01-A-082-v01.jpg": "89819bb95b6f831c5aa799aff10879c7eb30576a4dbca99415867738f5d9b3bf",
    "02-A-083-v01.jpg": "528e5ec51a7062227dd215eb75ff64dc3456aa790ee5831ff65fd6aca2277e40",
    "03-A-084-v01.jpg": "1aa72669ab2317e5815a79de398f7424baa8e9bba478bbc43e70f0af4a535942",
    "04-F-161-1-v01.jpg": "c1eab2737edfe63bd5a29e10133e1394fec935ebd83c13a43826721e4259f252",
    "05-F-161-1-v02.jpg": "27355cb5d65927ca0fd6b7c1c53af4db7ac7b1e24e68e376af8903c0c3af726b",
    "06-F-161-2-v01.jpg": "d2f847d050ff79402a542474d3e541d8d9595d1983848230ea9f52423e420c38",
    "07-F-161-2-v02.jpg": "4d87e365009a19c988334b9597638bde35fff30cefb15f4ff60bf980945eed05",
    "08-F-161-3-v01.jpg": "cf2cfa9f9612140aec7ff4c5fde08edd67e4f9805f634e421bbe5ab34618687c",
    "09-F-161-3-v02.jpg": "06c0e19d303b6df25f36941f21d7f352b29039783b5abace9f3286c3b12cb984",
    "10-F-161-4-v01.jpg": "aaba1209811187a50c8ca68b2a293a68f97e8ac2700720b3ee36daedec8a19c4",
    "11-F-161-4-v02.jpg": "36465902a0ec00312c3410f5a18cac3653d23d9fb1024e58bdff9faaa749b7ae",
}
# A/082, v1. Centre guesses from the plan in pixels. These are search windows.
WHEELS = [(218, 741), (433, 741), (647, 741), (861, 741), (1075, 741),
          (1289, 741), (1076, 356), (1291, 356)]
STOP_SEEDS = {
    7: [(1148, 607), (1166, 607), (1185, 605)],
    8: [(1363, 632), (1382, 629), (1401, 625)],
}
UNIT_SEEDS = {2: (522, 992), 3: (736, 992), 4: (953, 1014), 5: (1166, 1015)}
# A/084 v1. Working names for concentric circles. The central rim lies off sheet.
PLAN = {
    "R3": (286, 771, 39), "idler": (367, 906, 39), "R1": (442, 925, 39),
    "outer": (442, 769, 116), "inner": (442, 769, 77),
    "shaft_big": (597, 769, 78), "shaft_small": (597, 769, 39),
    "intermediate": (647, 874, 39),
}


def verify(root):
    for filename, digest in FILES.items():
        if sha256((root / filename).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Different source bytes in {filename}")


def ink(root, index, blur=2):
    # All three drawing files are stored in portrait orientation with a tag of 6.
    with Image.open(root / list(FILES)[index - 1]) as f:
        if f.getexif().get(274) != 6 or f.mode != "RGB":
            raise ValueError("Check orientation and colour channels")
        rgb = np.asarray(f, dtype=float)[::-1].transpose(1, 0, 2)
    grey = rgb[:, :, 1] if index == 3 else rgb.mean(axis=-1)
    return np.maximum(gaussian_filter(grey, blur) - grey, 0)


def fit(x, y, seed):
    if len(x) < 20:
        raise ValueError("Too few marks for this fit")

    def residual(v):
        return np.hypot(x - v[0], y - v[1]) - v[2]

    result = least_squares(residual, seed, loss="cauchy", f_scale=0.65)
    if not result.success:
        raise ValueError("No convergence")
    return [*result.x, np.median(np.abs(result.fun))]


def ring(g, x, y, r, width=1.9, threshold=4):
    # Follow the strongest dark mark in a narrow annulus on each ray. Robust
    # loss suppresses lettering and crossing lines. A large deviation fails.
    theta = np.arange(-pi, pi, 1 / max(50, r * 1.35))
    radii = r + np.arange(-width, width + .01, .2)[:, None]
    xx = x + radii * np.cos(theta)
    yy = y + radii * np.sin(theta)
    weight = map_coordinates(g, (yy, xx), order=1)
    peak = weight.max(axis=0)
    cols, = np.where(peak > max(np.median(peak) * .32, threshold))
    rows = weight[:, cols].argmax(axis=0)
    data = fit(xx[rows, cols], yy[rows, cols], [x, y, r])
    if dist(data[:2], (x, y)) > width or abs(data[2] - r) > width or data[3] > .8:
        raise ValueError(f"Ambiguous ring at {(x, y)} -> {data}")
    return data


def order(g, x, y):
    # Count repeated ink marks independent of their absolute angular phase.
    theta = np.arange(720) * pi / 360
    radius = np.arange(48, 61.1, .5)[:, None]
    v = map_coordinates(g, (y + radius * np.sin(theta), x + radius * np.cos(theta)), order=1)
    amplitudes = np.abs(np.fft.rfft(v, axis=1)).mean(axis=0)
    return int(np.argmax(amplitudes[5:110]) + 5)


def lever(e, end):
    d = [dist(e[:2], p[:2]) for p in end]
    a = [degrees(atan2(p[0] - e[0], p[1] - e[1])) for p in end]
    return dict(radii=d, spread=max(d) - min(d), degrees=a, step=np.diff(a).tolist())


def plan82(g):
    fig = {}
    for i, (x, y) in enumerate(WHEELS, 1):
        hub = ring(g, x, y, 17.6, 2.5)
        cx, cy = hub[:2]
        q = ring(g, cx + 75, cy + 56, 11)
        entry = dict(centre=hub, q=q, peak_order=order(g, cx, cy))
        if i in STOP_SEEDS:
            end = [ring(g, xx, yy, 6.6) for xx, yy in STOP_SEEDS[i]]
            n = ring(g, cx + 57.5, cy + 74, 11)
            entry.update(n=n, stops=end, about_q=lever(q, end), about_n=lever(n, end))
        if i in UNIT_SEEDS:
            entry["end"] = ring(g, *UNIT_SEEDS[i], 6.6)
        fig[str(i)] = entry
    return fig


def register(fig):
    # Hold the ends out of registration. Switching the datum probes a small
    # subset of possible distortions. It cannot remove perspective or shrinkage.
    trials = {}
    for unit in (2, 3, 4, 5):
        tens = 7 if unit <= 3 else 8
        lo, hi = fig[str(unit)], fig[str(tens)]
        pair = trials[f"{unit} to {tens}"] = {}
        for datum in ("centre", "q"):
            shift = np.subtract(hi[datum][:2], lo[datum][:2])
            p = np.add(lo["end"][:2], shift)
            pair[datum] = [dist(p, stop[:2]) for stop in hi["stops"]]
    return trials


def details82(g, fig):
    # The unnumbered plan below fig 6. The right pair of rings also show
    # outlines of slightly larger diameter. Keep their centres as observations.
    pins = {}
    for key, seeds in {
        "N": [(1361, 992), (1379, 992), (1398, 990), (1427, 980)],
        "C": [(1363, 1016), (1380, 1014), (1400, 1011), (1429, 1017)],
    }.items():
        pins[key] = {label: ring(g, x, y, r, 1.7)
                     for label, (x, y), r in zip(("dot", "middle", "right", "lift"), seeds,
                                                   (6.6, 6.6, 6.6, 15.5))}
    # In the plan below fig 1 check three dots on each line independently.
    pad = {key: [ring(g, x, y, 6.5, 1.7) for x, y in row]
           for key, row in {"N": [(290, 992), (308, 992), (326, 990)],
                            "C": [(290, 1016), (309, 1014), (328, 1010)]}.items()}
    registration = {}
    for key, i in (("N", "7"), ("C", "8")):
        shift = np.subtract(fig[i]["centre"][:2], fig["1"]["centre"][:2])
        registration[key] = [dist(np.add(x[:2], shift), y[:2])
                             for x, y in zip(pad[key], fig[i]["stops"])]
    return dict(pins=pins, pad=pad, errors=registration)


def elevation83(g):
    # Horizontal slices cross both pairs of rods away from their sleeves.
    measured = []
    for lo, hi in [(451 + 6, 473), (550, 571), (592, 645), (749, 775)]:
        profile = g[lo:hi, 1100:1160].mean(axis=0)
        peaks = find_peaks(profile, prominence=8, distance=5)[0] + 1100
        if len(peaks) != 4:
            raise ValueError(f"Check section {lo} with edges {peaks}")
        widths = np.diff(peaks)[::2]
        measured.append(dict(y=[lo, hi], edges=peaks.tolist(), widths=widths.tolist(),
                             spacing=float((peaks[2:] - peaks[:2]).mean())))
    return measured


def arc(g, seed):
    y = np.arange(660, 967)
    xx = 674 + seed - np.sqrt(seed**2 - (y - 768)**2)
    offsets = np.arange(-7, 7, .25)
    x = xx[:, None] + offsets
    marks = map_coordinates(g, (np.broadcast_to(y[:, None], x.shape), x), order=1)
    include = marks.max(axis=1) > 3.2
    pts = xx + offsets[marks.argmax(axis=1)]
    return fit(pts[include], y[include], [674 + seed, 768, seed])


def plan84(g):
    circles = {k: ring(g, *v, width=3) for k, v in PLAN.items()}
    arcs = [arc(g, guess) for guess in [420, 465, 500, 532, 580, 620, 698]]
    small = np.mean([circles[k][2] for k in ("R1", "idler", "R3", "shaft_small", "intermediate")])
    adjacent = [
        ("R1", "idler"), ("idler", "outer"), ("R3", "outer"),
        ("outer", "shaft_small"), ("shaft_big", "intermediate"),
    ]
    separation = {f"{i} to {j}": dist(circles[i][:2], circles[j][:2])
                  - circles[i][2] - circles[j][2] for i, j in adjacent}
    return dict(circles=circles, arc_fits=arcs, scale=small,
                relative_radii={k: v[2] / small for k, v in circles.items()},
                arc_relative=[a[2] / small for a in arcs], pitch_gaps=separation)


def measure(root):
    verify(root)
    fig = plan82(ink(root, 1))
    return {"A082": fig, "registration": register(fig), "details": details82(ink(root, 1), fig),
            "A083": elevation83(ink(root, 2)),
            "A084": plan84(ink(root, 3))}


def tidy(x):
    if isinstance(x, dict):
        return {k: tidy(v) for k, v in x.items()}
    if isinstance(x, list):
        return [tidy(i) for i in x]
    return round(float(x), 3) if isinstance(x, (float, np.floating)) else x


def compare(actual, target, key=""):
    if isinstance(target, (dict, list)):
        if type(actual) is not type(target) or len(actual) != len(target):
            raise ValueError(f"Shape differs at {key}")
        for i in (target if isinstance(target, dict) else range(len(target))):
            compare(actual[i], target[i], f"{key}/{i}")
    elif abs(actual - target) > (0.02 if isinstance(target, float) else 0):
        raise ValueError(f"Measurement changed at {key} ({actual} vs {target})")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--photos", type=Path, required=True)
    action = cli.add_mutually_exclusive_group()
    action.add_argument("--check", action="store_true")
    action.add_argument("--write", action="store_true")
    args = cli.parse_args()
    result = tidy(measure(args.photos))
    encoded = json.dumps(result, indent=2, allow_nan=False)
    if args.check:
        compare(result, json.loads(REFERENCE.read_text(encoding="utf-8")))
        print("All 11 digests and drawing measurements agree.")
    elif args.write:
        REFERENCE.write_text(encoded + "\n", encoding="utf-8", newline="\n")
    else:
        print(encoded)
