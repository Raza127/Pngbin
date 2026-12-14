export type VectorizeMode = 'color' | 'silhouette';

export interface VectorizeOptions {
  mode: VectorizeMode;
  colorCount: number; // 2..16 for color mode
  smoothness: number; // 0..10 (0 = sharp geometric corners, 10 = ultra smooth)
  detail: number; // 1..10 (1 = minimal paths/nodes, 10 = high detail)
  silhouetteColor: string;
  alphaThreshold?: number; // default 96
  maxTraceDim?: number; // default 380
}

export interface Point2D {
  x: number;
  y: number;
}

export type PathSegment =
  | { type: 'M'; x: number; y: number }
  | { type: 'L'; x: number; y: number }
  | { type: 'Q'; cx: number; cy: number; x: number; y: number }
  | { type: 'Z' };

export interface VectorLayer {
  color: string;
  subpaths: PathSegment[][];
  pixelCount: number;
}

export interface VectorizeResult {
  svgString: string;
  epsString: string;
  width: number;
  height: number;
  pathCount: number;
  nodeCount: number;
  colors: string[];
  layers: VectorLayer[];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function fmt(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

function quantizeColors(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  colorCount: number,
  alphaThreshold: number
): { assignments: Int16Array; palette: Array<{ r: number; g: number; b: number; hex: string }> } {
  const total = width * height;
  const assignments = new Int16Array(total).fill(-1);

  const samples: Array<[number, number, number]> = [];
  const fgIndices: number[] = [];

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    if (rgba[idx + 3] >= alphaThreshold) {
      fgIndices.push(i);
    }
  }

  if (fgIndices.length === 0) {
    return { assignments, palette: [] };
  }

  const maxSamples = 6000;
  const step = Math.max(1, Math.floor(fgIndices.length / maxSamples));
  for (let i = 0; i < fgIndices.length; i += step) {
    const idx = fgIndices[i] * 4;
    samples.push([rgba[idx], rgba[idx + 1], rgba[idx + 2]]);
  }

  const k = Math.max(1, Math.min(colorCount, samples.length));
  // Farthest-point seeding so distinct accent colors survive
  const centroids: Array<[number, number, number]> = [[...samples[0]]];
  const minDistSq = new Float64Array(samples.length).fill(Infinity);

  while (centroids.length < k) {
    const last = centroids[centroids.length - 1];
    let bestIdx = 0;
    let bestDist = -1;
    for (let s = 0; s < samples.length; s++) {
      const dr = samples[s][0] - last[0];
      const dg = samples[s][1] - last[1];
      const db = samples[s][2] - last[2];
      const d = dr * dr + dg * dg + db * db;
      if (d < minDistSq[s]) minDistSq[s] = d;
      if (minDistSq[s] > bestDist) {
        bestDist = minDistSq[s];
        bestIdx = s;
      }
    }
    if (bestDist <= 36) break;
    centroids.push([...samples[bestIdx]]);
  }

  // Refine centroids with K-Means
  const sumR = new Float64Array(centroids.length);
  const sumG = new Float64Array(centroids.length);
  const sumB = new Float64Array(centroids.length);
  const counts = new Int32Array(centroids.length);

  for (let iter = 0; iter < 8; iter++) {
    sumR.fill(0);
    sumG.fill(0);
    sumB.fill(0);
    counts.fill(0);

    for (let s = 0; s < samples.length; s++) {
      const [r, g, b] = samples[s];
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const dr = r - centroids[c][0];
        const dg = g - centroids[c][1];
        const db = b - centroids[c][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      sumR[bestC] += r;
      sumG[bestC] += g;
      sumB[bestC] += b;
      counts[bestC] += 1;
    }

    for (let c = 0; c < centroids.length; c++) {
      if (counts[c] > 0) {
        centroids[c][0] = sumR[c] / counts[c];
        centroids[c][1] = sumG[c] / counts[c];
        centroids[c][2] = sumB[c] / counts[c];
      }
    }
  }

  // Deduplicate near-identical centroids
  const merged: Array<[number, number, number]> = [];
  for (const c of centroids) {
    const duplicate = merged.some(
      (m) => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]) < 16
    );
    if (!duplicate) merged.push(c);
  }

  const palette = merged.map(([r, g, b]) => ({
    r,
    g,
    b,
    hex: rgbToHex(r, g, b),
  }));

  for (const pixelIndex of fgIndices) {
    const idx = pixelIndex * 4;
    const r = rgba[idx];
    const g = rgba[idx + 1];
    const b = rgba[idx + 2];
    let bestC = 0;
    let bestD = Infinity;
    for (let c = 0; c < palette.length; c++) {
      const dr = r - palette[c].r;
      const dg = g - palette[c].g;
      const db = b - palette[c].b;
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        bestC = c;
      }
    }
    assignments[pixelIndex] = bestC;
  }

  return { assignments, palette };
}

interface DirectedEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  used: boolean;
}

function traceMaskToPolygons(mask: Uint8Array, width: number, height: number): Point2D[][] {
  const stride = width + 1;
  const edges: DirectedEdge[] = [];
  const outgoing = new Map<number, number[]>();

  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const edgeIdx = edges.length;
    edges.push({ x1, y1, x2, y2, dx: x2 - x1, dy: y2 - y1, used: false });
    const key = y1 * stride + x1;
    const list = outgoing.get(key);
    if (list) list.push(edgeIdx);
    else outgoing.set(key, [edgeIdx]);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x] === 0) continue;
      if (y === 0 || mask[(y - 1) * width + x] === 0) addEdge(x, y, x + 1, y);
      if (x === width - 1 || mask[y * width + (x + 1)] === 0) addEdge(x + 1, y, x + 1, y + 1);
      if (y === height - 1 || mask[(y + 1) * width + x] === 0) addEdge(x + 1, y + 1, x, y + 1);
      if (x === 0 || mask[y * width + (x - 1)] === 0) addEdge(x, y + 1, x, y);
    }
  }

  const polygons: Point2D[][] = [];

  for (let i = 0; i < edges.length; i++) {
    if (edges[i].used) continue;

    const poly: Point2D[] = [];
    let current = edges[i];
    const startX = current.x1;
    const startY = current.y1;

    while (current && !current.used) {
      current.used = true;
      poly.push({ x: current.x1, y: current.y1 });

      const nextX = current.x2;
      const nextY = current.y2;
      if (nextX === startX && nextY === startY) {
        break;
      }

      const candidates = outgoing.get(nextY * stride + nextX);
      if (!candidates || candidates.length === 0) break;

      // Prefer turning right (-dy, dx) to keep touching diagonal corners separated cleanly
      const prefDirs: Array<[number, number]> = [
        [-current.dy, current.dx],
        [current.dx, current.dy],
        [current.dy, -current.dx],
      ];

      let chosen: DirectedEdge | undefined;
      for (const [pdx, pdy] of prefDirs) {
        for (const cIdx of candidates) {
          const cand = edges[cIdx];
          if (!cand.used && cand.dx === pdx && cand.dy === pdy) {
            chosen = cand;
            break;
          }
        }
        if (chosen) break;
      }

      if (!chosen) {
        for (const cIdx of candidates) {
          if (!edges[cIdx].used) {
            chosen = edges[cIdx];
            break;
          }
        }
      }

      if (!chosen) break;
      current = chosen;
    }

    if (poly.length >= 4) {
      polygons.push(poly);
    }
  }

  return polygons;
}

function removeCollinearPoints(points: Point2D[]): Point2D[] {
  const n = points.length;
  if (n < 3) return points;
  const out: Point2D[] = [];
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];
    const cross = (curr.x - prev.x) * (next.y - curr.y) - (curr.y - prev.y) * (next.x - curr.x);
    if (Math.abs(cross) > 1e-6) {
      out.push(curr);
    }
  }
  return out;
}

function pointToSegmentDistSq(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  }
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return (p.x - projX) ** 2 + (p.y - projY) ** 2;
}

function rdpOpen(points: Point2D[], epsSq: number): Point2D[] {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let splitIdx = 0;
  const first = points[0];
  const last = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const d = pointToSegmentDistSq(points[i], first, last);
    if (d > maxDist) {
      maxDist = d;
      splitIdx = i;
    }
  }

  if (maxDist > epsSq) {
    const left = rdpOpen(points.slice(0, splitIdx + 1), epsSq);
    const right = rdpOpen(points.slice(splitIdx), epsSq);
    return left.slice(0, -1).concat(right);
  }
  return [first, last];
}

function simplifyClosedPolygon(points: Point2D[], epsilon: number): Point2D[] {
  const clean = removeCollinearPoints(points);
  if (clean.length <= 4 || epsilon <= 0) return clean;

  // Split closed ring at farthest vertex from index 0 so endpoints stay anchored
  let farIdx = 1;
  let farDist = -1;
  for (let i = 1; i < clean.length; i++) {
    const d = (clean[i].x - clean[0].x) ** 2 + (clean[i].y - clean[0].y) ** 2;
    if (d > farDist) {
      farDist = d;
      farIdx = i;
    }
  }

  const epsSq = epsilon * epsilon;
  const half1 = rdpOpen(clean.slice(0, farIdx + 1), epsSq);
  const half2 = rdpOpen([...clean.slice(farIdx), clean[0]], epsSq);
  const combined = half1.slice(0, -1).concat(half2.slice(0, -1));
  return combined.length >= 3 ? combined : clean;
}

function polygonArea(points: Point2D[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    area += p1.x * p2.y - p2.x * p1.y;
  }
  return Math.abs(area) * 0.5;
}

function buildSmoothSubpath(points: Point2D[], scaleX: number, scaleY: number, smoothness: number): PathSegment[] {
  const scaled = points.map((p) => ({ x: p.x * scaleX, y: p.y * scaleY }));
  const n = scaled.length;
  if (n < 3) return [];

  if (smoothness <= 0) {
    const segs: PathSegment[] = [{ type: 'M', x: scaled[0].x, y: scaled[0].y }];
    for (let i = 1; i < n; i++) {
      segs.push({ type: 'L', x: scaled[i].x, y: scaled[i].y });
    }
    segs.push({ type: 'Z' });
    return segs;
  }

  // Corner-chamfer quadratic Bezier smoothing keeps long edges straight while rounding corners
  const factor = Math.min(0.46, (smoothness / 10) * 0.46);
  const segs: PathSegment[] = [];

  for (let i = 0; i < n; i++) {
    const prev = scaled[(i - 1 + n) % n];
    const curr = scaled[i];
    const next = scaled[(i + 1) % n];

    const ax = curr.x + (prev.x - curr.x) * factor;
    const ay = curr.y + (prev.y - curr.y) * factor;
    const bx = curr.x + (next.x - curr.x) * factor;
    const by = curr.y + (next.y - curr.y) * factor;

    if (i === 0) {
      segs.push({ type: 'M', x: ax, y: ay });
    } else {
      segs.push({ type: 'L', x: ax, y: ay });
    }
    segs.push({ type: 'Q', cx: curr.x, cy: curr.y, x: bx, y: by });
  }

  segs.push({ type: 'Z' });
  return segs;
}

function subpathsToSvgD(subpaths: PathSegment[][]): string {
  const parts: string[] = [];
  for (const sp of subpaths) {
    for (const seg of sp) {
      if (seg.type === 'M') parts.push(`M${fmt(seg.x)} ${fmt(seg.y)}`);
      else if (seg.type === 'L') parts.push(`L${fmt(seg.x)} ${fmt(seg.y)}`);
      else if (seg.type === 'Q') parts.push(`Q${fmt(seg.cx)} ${fmt(seg.cy)} ${fmt(seg.x)} ${fmt(seg.y)}`);
      else parts.push('Z');
    }
  }
  return parts.join('');
}

function buildEpsDocument(layers: VectorLayer[], width: number, height: number): string {
  const lines: string[] = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${Math.round(width)} ${Math.round(height)}`,
    '%%Creator: PNGbin Vectorizer',
    '%%LanguageLevel: 2',
    '%%EndComments',
    'gsave',
  ];

  for (const layer of layers) {
    if (layer.subpaths.length === 0) continue;
    const [r, g, b] = hexToRgbNormalized(layer.color);
    lines.push(`${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)} setrgbcolor`);
    lines.push('newpath');

    let curX = 0;
    let curY = 0;

    for (const sp of layer.subpaths) {
      for (const seg of sp) {
        if (seg.type === 'M') {
          curX = seg.x;
          curY = seg.y;
          lines.push(`${fmt(curX)} ${fmt(height - curY)} moveto`);
        } else if (seg.type === 'L') {
          curX = seg.x;
          curY = seg.y;
          lines.push(`${fmt(curX)} ${fmt(height - curY)} lineto`);
        } else if (seg.type === 'Q') {
          // Exact quadratic-to-cubic Bezier degree elevation for PostScript curveto
          const c1x = curX + (2 / 3) * (seg.cx - curX);
          const c1y = curY + (2 / 3) * (seg.cy - curY);
          const c2x = seg.x + (2 / 3) * (seg.cx - seg.x);
          const c2y = seg.y + (2 / 3) * (seg.cy - seg.y);
          curX = seg.x;
          curY = seg.y;
          lines.push(
            `${fmt(c1x)} ${fmt(height - c1y)} ${fmt(c2x)} ${fmt(height - c2y)} ${fmt(curX)} ${fmt(height - curY)} curveto`
          );
        } else {
          lines.push('closepath');
        }
      }
    }

    lines.push('eofill');
  }

  lines.push('grestore', '%%EOF');
  return lines.join('\n');
}

export function vectorizeRgbaBuffer(
  rgba: Uint8ClampedArray,
  traceW: number,
  traceH: number,
  outputW: number,
  outputH: number,
  options: VectorizeOptions
): VectorizeResult {
  const alphaThreshold = options.alphaThreshold ?? 96;
  const scaleX = outputW / traceW;
  const scaleY = outputH / traceH;

  // Higher detail -> smaller RDP epsilon & lower speck area cutoff
  const detailNorm = Math.max(1, Math.min(10, options.detail));
  const epsilon = 2.4 - ((detailNorm - 1) / 9) * 2.05; // 2.4px (low detail) -> 0.35px (high detail)
  const minArea = Math.max(2, 16 - detailNorm * 1.3);

  const rawLayers: Array<{ color: string; mask: Uint8Array; pixelCount: number }> = [];

  if (options.mode === 'silhouette') {
    const mask = new Uint8Array(traceW * traceH);
    let count = 0;
    for (let i = 0; i < traceW * traceH; i++) {
      if (rgba[i * 4 + 3] >= alphaThreshold) {
        mask[i] = 1;
        count++;
      }
    }
    if (count > 0) {
      rawLayers.push({
        color: options.silhouetteColor || '#0F172A',
        mask,
        pixelCount: count,
      });
    }
  } else {
    const { assignments, palette } = quantizeColors(
      rgba,
      traceW,
      traceH,
      options.colorCount,
      alphaThreshold
    );
    const masks = palette.map(() => new Uint8Array(traceW * traceH));
    const counts = new Int32Array(palette.length);

    for (let i = 0; i < assignments.length; i++) {
      const c = assignments[i];
      if (c >= 0) {
        masks[c][i] = 1;
        counts[c]++;
      }
    }

    for (let c = 0; c < palette.length; c++) {
      if (counts[c] > 0) {
        rawLayers.push({
          color: palette[c].hex,
          mask: masks[c],
          pixelCount: counts[c],
        });
      }
    }
    rawLayers.sort((a, b) => b.pixelCount - a.pixelCount);
  }

  const layers: VectorLayer[] = [];
  let pathCount = 0;
  let nodeCount = 0;

  for (const raw of rawLayers) {
    const polys = traceMaskToPolygons(raw.mask, traceW, traceH);
    const subpaths: PathSegment[][] = [];

    for (const poly of polys) {
      if (polygonArea(poly) < minArea) continue;
      const simplified = simplifyClosedPolygon(poly, epsilon);
      if (simplified.length < 3 || polygonArea(simplified) < minArea) continue;
      const sp = buildSmoothSubpath(simplified, scaleX, scaleY, options.smoothness);
      if (sp.length > 0) {
        subpaths.push(sp);
        nodeCount += simplified.length;
      }
    }

    if (subpaths.length > 0) {
      pathCount += subpaths.length;
      layers.push({
        color: raw.color,
        subpaths,
        pixelCount: raw.pixelCount,
      });
    }
  }

  const pathElements = layers
    .map((layer) => `  <path d="${subpathsToSvgD(layer.subpaths)}" fill="${layer.color}" fill-rule="evenodd"/>`)
    .join('\n');

  const svgString = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${outputW}" height="${outputH}" viewBox="0 0 ${outputW} ${outputH}">`,
    pathElements,
    '</svg>',
  ].join('\n');

  const epsString = buildEpsDocument(layers, outputW, outputH);

  return {
    svgString,
    epsString,
    width: outputW,
    height: outputH,
    pathCount,
    nodeCount,
    colors: layers.map((l) => l.color),
    layers,
  };
}

export function vectorizeHtmlImage(
  img: HTMLImageElement,
  options: VectorizeOptions
): VectorizeResult {
  const outputW = Math.max(1, img.naturalWidth);
  const outputH = Math.max(1, img.naturalHeight);
  const maxDim = options.maxTraceDim ?? 360;
  const scale = Math.min(1, maxDim / Math.max(outputW, outputH));
  const traceW = Math.max(1, Math.round(outputW * scale));
  const traceH = Math.max(1, Math.round(outputH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = traceW;
  canvas.height = traceH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }
  ctx.drawImage(img, 0, 0, traceW, traceH);
  const imgData = ctx.getImageData(0, 0, traceW, traceH);

  return vectorizeRgbaBuffer(imgData.data, traceW, traceH, outputW, outputH, options);
}
