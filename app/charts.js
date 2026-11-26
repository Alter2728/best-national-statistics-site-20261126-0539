// SVG chart builders. Each returns a string of inline SVG, sized by viewBox so it
// scales from desktop to phone without any library.

const TEAL = '#0e7c7b';
const TEAL_DARK = '#0a5c5b';
const AMBER = '#e8a33d';
const INK = '#1d2a32';
const GRID = '#dde6e8';

export function fmt(value, decimals) {
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function sparkline(series, width = 120, height = 36) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => {
    const x = (i / (series.length - 1)) * (width - 6) + 3;
    const y = height - 4 - ((v - min) / span) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = pts[pts.length - 1].split(',');
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" role="img" aria-label="trend"><polyline points="${pts.join(' ')}" fill="none" stroke="${TEAL}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${AMBER}"/></svg>`;
}

export function lineChart(years, series, decimals, unit) {
  const w = 720;
  const h = 320;
  const padL = 64;
  const padR = 16;
  const padT = 18;
  const padB = 36;
  const min0 = Math.min(...series, 0);
  const max0 = Math.max(...series);
  const span = (max0 - min0) || 1;
  const lo = min0 - span * 0.08;
  const hi = max0 + span * 0.12;
  const x = (i) => padL + (i / (series.length - 1)) * (w - padL - padR);
  const y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (h - padT - padB);
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = lo + ((hi - lo) * g) / 4;
    const gy = y(v);
    grid += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="${GRID}"/><text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="axis">${fmt(v, decimals)}</text>`;
  }
  const zero = lo < 0 ? `<line x1="${padL}" y1="${y(0).toFixed(1)}" x2="${w - padR}" y2="${y(0).toFixed(1)}" stroke="${INK}" stroke-width="1"/>` : '';
  const pts = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const dots = series.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" fill="${TEAL_DARK}"><title>${years[i]}: ${fmt(v, decimals)} ${unit}</title></circle>`).join('');
  const labels = years.map((yr, i) => (i % 2 === 0 || i === years.length - 1)
    ? `<text x="${x(i).toFixed(1)}" y="${h - 12}" text-anchor="middle" class="axis">${yr}</text>` : '').join('');
  const area = `M${x(0).toFixed(1)},${y(series[0]).toFixed(1)} ` + series.map((v, i) => `L${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ') + ` L${x(series.length - 1).toFixed(1)},${(h - padB).toFixed(1)} L${x(0).toFixed(1)},${(h - padB).toFixed(1)} Z`;
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="line chart">${grid}${zero}<path d="${area}" fill="${TEAL}" opacity="0.12"/><polyline points="${pts}" fill="none" stroke="${TEAL}" stroke-width="3" stroke-linejoin="round"/>${dots}${labels}</svg>`;
}

export function barChart(rows, valueOf, labelOf, format) {
  const rowH = 34;
  const w = 720;
  const h = rows.length * rowH + 12;
  const labelW = 200;
  const max = Math.max(...rows.map(valueOf));
  const bars = rows.map((row, i) => {
    const v = valueOf(row);
    const bw = ((w - labelW - 90) * v) / max;
    const y = 8 + i * rowH;
    return `<text x="${labelW - 10}" y="${y + 19}" text-anchor="end" class="barlabel">${labelOf(row)}</text><rect x="${labelW}" y="${y + 4}" width="${bw.toFixed(1)}" height="20" rx="4" fill="${i === 0 ? AMBER : TEAL}"/><text x="${labelW + bw + 8}" y="${y + 19}" class="barvalue">${format(v)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="bar chart">${bars}</svg>`;
}

export function pyramidChart(rows) {
  const rowH = 24;
  const w = 720;
  const h = rows.length * rowH + 34;
  const mid = w / 2;
  const half = 250;
  const max = Math.max(...rows.map((r) => Math.max(r.male, r.female)));
  const bars = rows.map((r, i) => {
    const y = 10 + i * rowH;
    const mw = (half * r.male) / max;
    const fw = (half * r.female) / max;
    return `<rect x="${(mid - mw).toFixed(1)}" y="${y}" width="${mw.toFixed(1)}" height="16" rx="3" fill="${TEAL}"/><rect x="${mid}" y="${y}" width="${fw.toFixed(1)}" height="16" rx="3" fill="${AMBER}"/><text x="${mid}" y="${y + 13}" text-anchor="middle" class="pyrlabel">${r.age}</text>`;
  }).join('');
  const legend = `<rect x="${mid - 190}" y="${h - 20}" width="14" height="10" fill="${TEAL}"/><text x="${mid - 170}" y="${h - 11}" class="axis">Male</text><rect x="${mid + 60}" y="${h - 20}" width="14" height="10" fill="${AMBER}"/><text x="${mid + 80}" y="${h - 11}" class="axis">Female</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="population pyramid">${bars}${legend}</svg>`;
}

export function shareBar(sectors) {
  const palette = ['#0e7c7b', '#e8a33d', '#3a6ea5', '#7fb069', '#bc4749', '#6a4c93', '#1982c4', '#8ac926', '#ffca3a', '#9aa5b1'];
  const w = 720;
  let x = 0;
  const segs = sectors.map((s, i) => {
    const sw = (w * s.share) / 100;
    const rect = `<rect x="${x.toFixed(1)}" y="6" width="${sw.toFixed(1)}" height="30" fill="${palette[i % palette.length]}"><title>${s.name}: ${s.share}%</title></rect>`;
    x += sw;
    return rect;
  }).join('');
  return `<svg viewBox="0 0 ${w} 42" class="chart sharebar" role="img" aria-label="GDP shares by sector">${segs}</svg>`;
}
