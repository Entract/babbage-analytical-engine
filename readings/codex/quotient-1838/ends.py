"""Second reading of A/063/1. Where are the two outlines relative to m?"""
from pathlib import Path
from math import atan2, degrees, radians, sin
from statistics import median
import argparse
import json

import numpy as np
from scipy.ndimage import map_coordinates
from scipy.signal import find_peaks
from gauge import HERE, RECORD, VIEWS, intensities, signal, short
from hashlib import sha256


def edges(field, x, y, radius, origin):
    # Scan complete circles. Pick the strongest nearby boundaries of the
    # outlines facing m and facing away from m. Keep their unrounded offsets.
    a = np.arange(-90, 270, .125)
    y0 = y+np.sin(np.deg2rad(a))*radius-.5
    x0 = x+np.cos(np.deg2rad(a))*radius-.5
    contrast = map_coordinates(field, [y0, x0], order=1)
    peaks = find_peaks(contrast, height=5, distance=14)[0]
    result = []
    for side in (18, 180):
        bounds = []
        for offset in (-10, 10):
            candidates = [i for i in peaks if abs(a[i]-origin-side-offset)<5.5]
            if not candidates:
                raise ValueError(f'No edge at r={radius}')
            j = max(candidates, key=lambda i: contrast[i])
            bounds.append(float(a[j]))
        result.append(bounds)
    return result


def read(file):
    if sha256(file.read_bytes()).hexdigest() != VIEWS['A-063-1'][-1]:
        raise ValueError('Check version of BAB/A/063/1')
    data = json.loads(RECORD.read_bytes())['A-063-1']
    scale = data['ruler']['scale']
    f = data['figures']
    u, v, _ = f['m']['circle']
    ink = signal(intensities(file), 1)
    result = {}
    for k in 'kl':
        x, y, _ = f[k]['circle']
        origin = degrees(atan2(v-y, u-x))
        records = []
        for radius in range(28, 37):
            marks = edges(ink, x, y, radius, origin)
            angles = [(l+r)/2-origin for l, r in marks]
            widths = [2*radius*sin(radians((r-l)/2))/scale for l, r in marks]
            records.append(dict(radius=radius, bearings=marks, toM=angles, widths=widths,
                                separation=angles[1]-angles[0]))
        result[k] = dict(origin=origin, readings=records,
                         separation=median(t['separation'] for t in records),
                         widthAtOuterEnd=median(w for t in records[-4:] for w in t['widths']))
    return short(result)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('photo', type=Path)
    opt = cli.add_mutually_exclusive_group()
    opt.add_argument('--check', action='store_true')
    opt.add_argument('--write', action='store_true')
    args = cli.parse_args()
    measured = read(args.photo)
    path = HERE/'ends.json'
    result = json.dumps(measured, indent=2, allow_nan=False)+'\n'
    if args.check:
        if measured != json.loads(path.read_bytes()):
            raise SystemExit('Measured ends differ')
        print('The two sets of end outlines on A/063/1 agree with the record.')
    elif args.write:
        path.write_text(result, encoding='utf-8')
    else:
        print(result, end='')
