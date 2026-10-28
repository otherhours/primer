"""Trace the approved logo proof regions into compact, flat SVG paths.

Requires Pillow and NumPy. Run with the bundled workspace Python runtime.
Only the logo region is traced; captions and palette chips are excluded.
"""
from pathlib import Path
from collections import deque, defaultdict
import json
import math
import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[5]
STUDIES = REPO / 'assets/brand/explorations/2026-10-18'
OUTPUT = REPO / 'assets/brand/candidates/2026-10-18'
PALETTES = json.loads((STUDIES / 'flair-palettes/palettes-and-prompts.json').read_text())['concepts']
ERROR = 1.65


def unit(v):
    length = np.linalg.norm(v)
    return v / length if length else np.zeros_like(v)


def components(mask, minimum=100):
    """Four-connected components; reject antialiasing specks and tiny islands."""
    seen = np.zeros(mask.shape, dtype=bool)
    height, width = mask.shape
    result = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]:
            continue
        points = []
        queue = deque([(y, x)])
        seen[y, x] = True
        while queue:
            py, px = queue.popleft()
            points.append((py, px))
            for ny, nx in ((py-1, px), (py+1, px), (py, px-1), (py, px+1)):
                if 0 <= ny < height and 0 <= nx < width and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    queue.append((ny, nx))
        if len(points) >= minimum:
            result.append(np.asarray(points, dtype=np.int32))
    return sorted(result, key=len, reverse=True)


def mask_for(points, shape):
    mask = np.zeros(shape, dtype=bool)
    for component in points:
        mask[component[:, 0], component[:, 1]] = True
    return mask


def area(points):
    p = np.asarray(points)
    return float(np.sum(p[:, 0] * np.roll(p[:, 1], -1) - p[:, 1] * np.roll(p[:, 0], -1)) / 2)


def contours(mask):
    """Oriented pixel-cell boundaries, including counter contours."""
    edges = defaultdict(list)
    top = mask & ~np.vstack((np.zeros((1, mask.shape[1]), dtype=bool), mask[:-1]))
    bottom = mask & ~np.vstack((mask[1:], np.zeros((1, mask.shape[1]), dtype=bool)))
    left = mask & ~np.hstack((np.zeros((mask.shape[0], 1), dtype=bool), mask[:, :-1]))
    right = mask & ~np.hstack((mask[:, 1:], np.zeros((mask.shape[0], 1), dtype=bool)))
    for y, x in zip(*np.nonzero(top)):
        edges[(int(x), int(y))].append((int(x+1), int(y)))
    for y, x in zip(*np.nonzero(right)):
        edges[(int(x+1), int(y))].append((int(x+1), int(y+1)))
    for y, x in zip(*np.nonzero(bottom)):
        edges[(int(x+1), int(y+1))].append((int(x), int(y+1)))
    for y, x in zip(*np.nonzero(left)):
        edges[(int(x), int(y+1))].append((int(x), int(y)))
    loops = []
    while edges:
        start = next(iter(edges))
        current = start
        previous = None
        loop = []
        while True:
            loop.append(current)
            options = edges[current]
            if len(options) == 1 or previous is None:
                following = options.pop()
            else:
                incoming = np.asarray(current) - previous
                def turn(point):
                    outgoing = np.asarray(point) - current
                    return math.atan2(incoming[0] * outgoing[1] - incoming[1] * outgoing[0], np.dot(incoming, outgoing))
                following = max(options, key=turn)
                options.remove(following)
            if not options:
                del edges[current]
            previous, current = current, following
            if current == start:
                break
        if len(loop) >= 8 and abs(area(loop)) > 30:
            loops.append(np.asarray(loop, dtype=float))
    return sorted(loops, key=lambda p: abs(area(p)), reverse=True)


def rdp(points, tolerance):
    if len(points) <= 2:
        return points
    line = points[-1] - points[0]
    distance = np.linalg.norm(line)
    if distance == 0:
        distances = np.linalg.norm(points - points[0], axis=1)
    else:
        distances = np.abs(line[0] * (points[:, 1] - points[0, 1]) - line[1] * (points[:, 0] - points[0, 0])) / distance
    split = int(np.argmax(distances))
    if distances[split] <= tolerance:
        return points[[0, -1]]
    return np.vstack((rdp(points[:split+1], tolerance)[:-1], rdp(points[split:], tolerance)))


def simplify_closed(points):
    start = int(np.argmin(points[:, 0] + points[:, 1]))
    points = np.roll(points, -start, axis=0)
    split = int(np.argmax(np.linalg.norm(points - points[0], axis=1)))
    return np.vstack((rdp(points[:split+1], 2.25)[:-1], rdp(np.vstack((points[split:], points[:1])), 2.25)[:-1]))


def bezier(curve, u):
    u = np.asarray(u)
    return ((1-u)**3)[..., None] * curve[0] + (3*u*(1-u)**2)[..., None] * curve[1] + (3*u*u*(1-u))[..., None] * curve[2] + (u**3)[..., None] * curve[3]


def generate(points, parameters, tangent1, tangent2):
    b0 = (1-parameters)**3
    b1 = 3*parameters*(1-parameters)**2
    b2 = 3*parameters*parameters*(1-parameters)
    b3 = parameters**3
    a1 = b1[:, None] * tangent1
    a2 = b2[:, None] * tangent2
    c = np.array([[np.sum(a1*a1), np.sum(a1*a2)], [np.sum(a1*a2), np.sum(a2*a2)]])
    residual = points - (b0+b1)[:, None] * points[0] - (b2+b3)[:, None] * points[-1]
    x = np.array([np.sum(a1*residual), np.sum(a2*residual)])
    try:
        alpha1, alpha2 = np.linalg.solve(c, x)
    except np.linalg.LinAlgError:
        alpha1 = alpha2 = 0
    length = np.linalg.norm(points[-1] - points[0])
    if min(alpha1, alpha2) < 1e-5 * length or max(alpha1, alpha2) > length * 3:
        alpha1 = alpha2 = length / 3
    return np.asarray([points[0], points[0] + tangent1*alpha1, points[-1] + tangent2*alpha2, points[-1]])


def fit(points, tangent1=None, tangent2=None):
    tangent1 = unit(points[1] - points[0]) if tangent1 is None else tangent1
    tangent2 = unit(points[-2] - points[-1]) if tangent2 is None else tangent2
    if len(points) == 2:
        return [('L', points[-1])]
    chord = points[-1] - points[0]
    length = np.linalg.norm(chord)
    if length:
        distances = np.abs(chord[0] * (points[:, 1] - points[0, 1]) - chord[1] * (points[:, 0] - points[0, 0])) / length
        if np.max(distances) < ERROR * .55:
            return [('L', points[-1])]
    parameters = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]
    parameters /= parameters[-1]
    for iteration in range(5):
        curve = generate(points, parameters, tangent1, tangent2)
        delta = bezier(curve, parameters) - points
        squared = np.sum(delta*delta, axis=1)
        split = int(np.argmax(squared))
        error = float(squared[split])
        if error <= ERROR**2:
            return [('C', curve[1:])]
        if error > ERROR**2 * 8:
            break
        derivative1 = 3 * np.diff(curve, axis=0)
        derivative2 = 2 * np.diff(derivative1, axis=0)
        u = parameters
        first = (1-u)[:, None]**2 * derivative1[0] + (2*u*(1-u))[:, None] * derivative1[1] + u[:, None]**2 * derivative1[2]
        second = (1-u)[:, None] * derivative2[0] + u[:, None] * derivative2[1]
        denominator = np.sum(first*first + delta*second, axis=1)
        updated = np.clip(u - np.divide(np.sum(delta*first, axis=1), denominator, out=np.zeros_like(u), where=np.abs(denominator)>1e-9), 0, 1)
        if np.any(np.diff(updated) <= 0):
            break
        parameters = updated
    split = max(1, min(split, len(points)-2))
    tangent_center = unit(points[split-1] - points[split+1])
    return fit(points[:split+1], tangent1, tangent_center) + fit(points[split:], -tangent_center, tangent2)


def smooth_path(points, origin, scale):
    points = simplify_closed(points)
    def dense(polyline):
        # Constrain long straight spans as well as their endpoints. Otherwise a
        # cubic spanning a rounded corner can bow across a sparsely sampled edge.
        samples = []
        for a, b in zip(polyline[:-1], polyline[1:]):
            count = max(2, int(math.ceil(np.linalg.norm(b-a) / 3)) + 1)
            samples.append(np.linspace(a, b, count)[:-1])
        return np.vstack(samples + [polyline[-1:]])
    angles = []
    for i, p in enumerate(points):
        before = unit(p - points[i-1])
        after = unit(points[(i+1) % len(points)] - p)
        angles.append(math.degrees(math.acos(np.clip(np.dot(before, after), -1, 1))))
    corners = [i for i, angle in enumerate(angles) if angle > 36]
    def coords(p):
        values = (np.asarray(p) - origin) * scale
        return ' '.join(f'{v:.2f}'.rstrip('0').rstrip('.') for v in values.ravel())
    if corners:
        rotated = np.roll(points, -corners[0], axis=0)
        corner_indices = sorted((index-corners[0]) % len(points) for index in corners)
        closed = np.vstack((rotated, rotated[:1]))
        starts = corner_indices + [len(points)]
        commands = []
        for start, end in zip(starts[:-1], starts[1:]):
            commands.extend(fit(dense(closed[start:end+1])))
        first = rotated[0]
    else:
        closed = np.vstack((points, points[:1]))
        tangent = unit(points[1] - points[-1])
        commands = fit(dense(closed), tangent, -tangent)
        first = points[0]
    return 'M' + coords(first) + ''.join(kind + coords(values) for kind, values in commands) + 'Z'


def hex_rgb(value):
    return np.asarray([int(value[i:i+2], 16) for i in (1, 3, 5)], dtype=float)


def write_svg(path, viewbox, paths):
    content = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + viewbox + '">'
    for color, data in paths:
        content += '<path fill="' + color + '" fill-rule="evenodd" d="' + data + '"/>'
    content += '</svg>\n'
    path.write_text(content)


def trace(item):
    source = STUDIES / 'flair-palettes' / item['file']
    rgb = np.asarray(Image.open(source).convert('RGB'), dtype=float)[:1040]
    colors = np.asarray([hex_rgb(item[key]) for key in ('body', 'braces', 'token', 'background')])
    classes = np.argmin(np.sum((rgb[:, :, None, :] - colors)**2, axis=3), axis=2)
    ink_components = components(classes == 0)
    plate = ink_components[0]
    min_y, min_x = np.min(plate, axis=0)
    max_y, max_x = np.max(plate, axis=0) + 1
    bounds = np.zeros(classes.shape, dtype=bool)
    bounds[min_y:max_y, min_x:max_x] = True
    reverse = item['id'] == '04-reverse-ink'
    if reverse:
        base_mask = mask_for([c for c in ink_components if np.all((c[:, 0] >= min_y) & (c[:, 0] < max_y) & (c[:, 1] >= min_x) & (c[:, 1] < max_x))][:3], classes.shape)
        base_loops = contours(base_mask)
        brace_loops = []
    else:
        # Include isolated same-ink pieces such as Punch cut's triangular counters.
        plate_mask = mask_for(ink_components, classes.shape) & bounds
        base_loops = contours(plate_mask)[:1]
        # Detect light glyphs as counters in the dark plate. The two pale palette
        # colors are too similar to classify their textured proof pixels directly.
        counters = [c for c in components(~plate_mask & bounds) if not np.any(
            (c[:, 0] == min_y) | (c[:, 0] == max_y-1) |
            (c[:, 1] == min_x) | (c[:, 1] == max_x-1))]
        assert len(counters) >= 3, item['id']
        brace_components = counters[:2]
        brace_loops = []
        for component in brace_components[:2]:
            loops = contours(mask_for([component], classes.shape))
            # Pale raster texture must not become little holes in the vector.
            # Punch cut deliberately has one triangular counter per brace.
            brace_loops.extend(loops[:2] if item['id'] == '05-punch-cut' else loops[:1])
    token_components = components((classes == 2) & bounds) if reverse else counters[2:3]
    assert token_components, item['id']
    token_loops = contours(mask_for(token_components[:1], classes.shape))
    padding = max(max_x-min_x, max_y-min_y) * .012
    origin = np.asarray([min_x-padding, min_y-padding])
    scale = 1000 / max(max_x-min_x+2*padding, max_y-min_y+2*padding)
    width, height = (np.asarray([max_x-min_x, max_y-min_y]) + 2*padding) * scale
    viewbox = f'{width:.2f} {height:.2f}'
    convert = lambda loops: ''.join(smooth_path(loop, origin, scale) for loop in loops)
    base, brace, token = convert(base_loops), convert(brace_loops), convert(token_loops)
    paths = [(item['body'], base)]
    if brace:
        paths.append((item['braces'], brace))
    paths.append((item['token'], token))
    write_svg(OUTPUT / (item['id'] + '.svg'), viewbox, paths)
    # Filled versions punch all three glyphs through a single ink silhouette.
    # Reverse ink keeps its transparent frame interior and solid ink glyphs.
    write_svg(OUTPUT / 'mono' / (item['id'] + '.svg'), viewbox, [('currentColor', base+brace+token)])
    return {'id': item['id'], 'color': item['id']+'.svg', 'mono': 'mono/'+item['id']+'.svg', 'palette': {k: item[k] for k in ('body', 'braces', 'token')}, 'sourceProof': str(source.relative_to(REPO)), 'viewBox': '0 0 '+viewbox, 'contours': {'base': len(base_loops), 'braces': len(brace_loops), 'token': len(token_loops)}}


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / 'mono').mkdir(exist_ok=True)
    records = [trace(item) for item in PALETTES]
    (OUTPUT / 'manifest.json').write_text(json.dumps({'status': 'candidate-assets', 'format': 'svg-paths', 'background': 'transparent', 'source': 'Vector contours traced and smoothed from approved color proofs; solid intended palette values replace raster texture.', 'logos': records}, indent=2) + '\n')
    print(json.dumps(records, indent=2))
