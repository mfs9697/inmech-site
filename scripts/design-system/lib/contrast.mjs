// Contrast from computed colours. The method is the one used by DS-WP2/DS-WP2A:
// backgrounds are flattened from the root down, a gradient is judged by its
// worst colour stop, and a raster background makes the result indeterminate.
// Pseudo-elements and overlapping siblings are not taken into account.

export function parseColor(text) {
  const rgb = text.match(/rgba?\(([^)]+)\)/);
  if (rgb) {
    const v = rgb[1].split(/[, /]+/).filter(Boolean).map(Number);
    return [v[0], v[1], v[2], v[3] ?? 1];
  }
  const srgb = text.match(/color\(srgb ([^)]+)\)/);
  if (srgb) {
    const v = srgb[1].split(/[ /]+/).filter(Boolean).map(Number);
    return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1];
  }
  return null;
}

export const composite = (top, bottom) =>
  [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3])).concat(1);

export function luminance(color) {
  const f = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(color[0]) + 0.7152 * f(color[1]) + 0.0722 * f(color[2]);
}

export function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/**
 * @param {Array<{color: string, image: string}>} layers from the root to the element
 * @returns {number[][] | null} candidate background colours, null if indeterminate
 */
export function flattenBackground(layers) {
  let result = [[255, 255, 255, 1]];
  for (const layer of layers) {
    const color = parseColor(layer.color);
    if (color && color[3]) result = result.map((b) => composite(color, b));
    if (!layer.image || layer.image === 'none') continue;
    if (/url\(/.test(layer.image)) return null;
    // CSS paints the listed layers last-to-first.
    const gradients = layer.image.split(/,(?=\s*(?:repeating-)?(?:linear|radial|conic)-gradient)/).reverse();
    for (const gradient of gradients) {
      const stops = (gradient.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g) || []).map(parseColor).filter(Boolean);
      if (stops.length) result = result.flatMap((b) => stops.map((stop) => composite(stop, b)));
      if (result.length > 12) {
        result = result.sort((a, b) => luminance(a) - luminance(b)).filter((_, i, l) => i < 6 || i >= l.length - 6);
      }
    }
  }
  return result;
}

/** Worst ratio of a foreground over any candidate background; null if indeterminate. */
export function worstRatio(foreground, layers, opacity = 1) {
  const color = parseColor(foreground);
  const backgrounds = flattenBackground(layers);
  if (!color || !backgrounds || opacity < 0.05) return null;
  const value = Math.min(...backgrounds.map((b) => ratio(composite([color[0], color[1], color[2], color[3] * opacity], b), b)));
  return Math.round(value * 100) / 100;
}

export function requiredRatio(fontSizePx, fontWeight) {
  return fontSizePx >= 24 || (fontSizePx >= 18.66 && fontWeight >= 700) ? 3 : 4.5;
}
