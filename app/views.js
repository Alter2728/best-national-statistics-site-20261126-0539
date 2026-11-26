// Page views for NusaStats. Each function returns the HTML for one hash route.
// Links use hash routes (#/economy, #/indicator/population, ...) so the whole site
// works from plain static files with no server routing.

import { YEARS, INDICATORS, HEADLINES, PYRAMID, SECTORS, PROVINCES } from './data.js';
import { fmt, sparkline, lineChart, barChart, pyramidChart, shareBar } from './charts.js';

export function indicatorById(id) {
  return INDICATORS.find((d) => d.id === id) || INDICATORS[0];
}

function kpiCards() {
  return HEADLINES.map((h) => {
    const ind = indicatorById(h.id);
    return `<a class="kpi" href="#/indicator/${h.id}">
      <span class="kpi-label">${h.label}</span>
      <span class="kpi-value">${h.value}</span>
      ${sparkline(ind.series)}
      <span class="kpi-note">${h.note}</span>
      <span class="kpi-delta">${h.delta}</span>
    </a>`;
  }).join('');
}

function indicatorTable(ind) {
  const rows = YEARS.map((yr, i) => {
    const prev = i > 0 ? ind.series[i - 1] : null;
    const change = prev === null ? '—' : (ind.series[i] - prev >= 0 ? '+' : '') + fmt(ind.series[i] - prev, ind.decimals);
    return `<tr><td>${yr}</td><td class="num">${fmt(ind.series[i], ind.decimals)}</td><td class="num">${change}</td></tr>`;
  }).join('');
  return `<table class="data"><thead><tr><th>Year</th><th class="num">${ind.name} (${ind.unit})</th><th class="num">Change</th></tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderOverview() {
  const pop = indicatorById('population');
  const topProvinces = [...PROVINCES].sort((a, b) => b.pop - a.pop).slice(0, 8);
  return `
  <section class="hero">
    <h1>Indonesia in numbers</h1>
    <p class="lede">Official statistics for 283.5 million people across 38 provinces and more than 17,000 islands — every figure with its source and year, free to explore and download.</p>
    <p class="hero-links"><a class="btn" href="#/explorer">Explore the data</a> <a class="btn ghost" href="#/regions">Browse provinces</a></p>
  </section>
  <section class="kpis">${kpiCards()}</section>
  <section class="panel">
    <h2>Population, 2015–2024</h2>
    ${lineChart(YEARS, pop.series, pop.decimals, pop.unit)}
    <p class="source">Source: ${pop.source}. Growth slowed from 1.2% a year in 2015 to about 0.8% in 2024.</p>
  </section>
  <section class="grid2">
    <div class="panel">
      <h2>Most populous provinces</h2>
      ${barChart(topProvinces, (p) => p.pop, (p) => p.name, (v) => fmt(v / 1000, 1) + ' m')}
      <p class="source">Source: BPS mid-year estimates, 2024. Java holds about 56% of the population on 7% of the land.</p>
    </div>
    <div class="panel">
      <h2>GDP by sector, 2024</h2>
      ${shareBar(SECTORS)}
      <ul class="legend">${SECTORS.slice(0, 5).map((s) => `<li>${s.name} — ${s.share}%</li>`).join('')}</ul>
      <p class="source">Source: BPS national accounts, 2024. <a href="#/economy">See the full breakdown</a>.</p>
    </div>
  </section>`;
}

export function renderEconomy(state) {
  const ind = indicatorById(state.indicator || 'gdp-growth');
  const years = state.range === '5y' ? YEARS.slice(5) : YEARS;
  const series = state.range === '5y' ? ind.series.slice(5) : ind.series;
  const tabs = ['gdp-growth', 'gdp-per-capita', 'inflation'].map((id) => {
    const d = indicatorById(id);
    return `<a class="chip${d.id === ind.id ? ' on' : ''}" href="#/economy?i=${id}&r=${state.range || '10y'}">${d.name}</a>`;
  }).join('');
  return `
  <h1>Economy</h1>
  <p class="lede">Growth held near 5% through 2024 while inflation fell to its lowest December reading in two decades. Pick an indicator and a range to inspect the series.</p>
  <div class="chips">${tabs}
    <span class="spacer"></span>
    <a class="chip${state.range !== '5y' ? ' on' : ''}" href="#/economy?i=${ind.id}&r=10y">2015–2024</a>
    <a class="chip${state.range === '5y' ? ' on' : ''}" href="#/economy?i=${ind.id}&r=5y">2020–2024</a>
  </div>
  <section class="panel">
    <h2>${ind.name}</h2>
    ${lineChart(years, series, ind.decimals, ind.unit)}
    <p>${ind.blurb}</p>
    <p class="source">Source: ${ind.source}. <a href="#/indicator/${ind.id}">Open the full table</a>.</p>
  </section>
  <section class="panel">
    <h2>Where GDP comes from, 2024</h2>
    ${barChart(SECTORS, (s) => s.share, (s) => s.name, (v) => fmt(v, 1) + '%')}
    <p class="source">Source: BPS national accounts, 2024. Manufacturing is the largest sector at 19.0% of GDP; agriculture still employs about 28% of workers.</p>
  </section>`;
}

export function renderPeople() {
  const totalMale = PYRAMID.reduce((a, r) => a + r.male, 0);
  const totalFemale = PYRAMID.reduce((a, r) => a + r.female, 0);
  const working = PYRAMID.filter((r) => !['0–4', '5–9', '10–14', '65–69', '70–74', '75+'].includes(r.age)).reduce((a, r) => a + r.male + r.female, 0);
  return `
  <h1>People</h1>
  <p class="lede">Indonesia is young but ageing: the median age is about 30, and the working-age share is near its peak — the demographic window economists call the bonus.</p>
  <section class="kpis small">
    <div class="kpi static"><span class="kpi-label">Median age</span><span class="kpi-value">30.1 years</span><span class="kpi-note">BPS projection, 2024</span></div>
    <div class="kpi static"><span class="kpi-label">Working age 15–64</span><span class="kpi-value">${fmt(working, 0)} million</span><span class="kpi-note">About 69% of the population</span></div>
    <div class="kpi static"><span class="kpi-label">Sex ratio</span><span class="kpi-value">${fmt((totalMale / totalFemale) * 100, 1)}</span><span class="kpi-note">Men per 100 women</span></div>
    <div class="kpi static"><span class="kpi-label">Urban share</span><span class="kpi-value">59%</span><span class="kpi-note">BPS projection, 2024</span></div>
  </section>
  <section class="panel">
    <h2>Population pyramid, 2024</h2>
    ${pyramidChart(PYRAMID)}
    <p class="source">Source: BPS population projection, 2024 (millions per five-year age group). The wide 15–39 bulge is the workforce of the next two decades.</p>
  </section>
  <section class="panel">
    <h2>Life expectancy keeps rising</h2>
    ${lineChart(YEARS, indicatorById('life-expectancy').series, 2, 'years')}
    <p>${indicatorById('life-expectancy').blurb}</p>
    <p class="source">Source: ${indicatorById('life-expectancy').source}. <a href="#/indicator/life-expectancy">See the series</a>.</p>
  </section>
  <section class="grid2">
    <div class="panel"><h2>Poverty keeps falling</h2><p>${indicatorById('poverty').blurb}</p><p class="source">Source: ${indicatorById('poverty').source}. <a href="#/indicator/poverty">See the series</a>.</p></div>
    <div class="panel"><h2>Jobs and inequality</h2><p>${indicatorById('unemployment').blurb}</p><p class="source">Source: ${indicatorById('unemployment').source}. <a href="#/indicator/unemployment">See the series</a>.</p></div>
  </section>`;
}

export function renderRegions(state) {
  const q = (state.q || '').toLowerCase();
  const island = state.island || 'All islands';
  let rows = PROVINCES.filter((p) => (island === 'All islands' || p.island === island)
    && (p.name.toLowerCase().includes(q) || p.capital.toLowerCase().includes(q)));
  const sort = state.sort || 'pop';
  rows = [...rows].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.pop - a.pop));
  const total = rows.reduce((a, p) => a + p.pop, 0);
  const body = rows.map((p, i) => `<tr><td class="num">${i + 1}</td><td>${p.name}</td><td>${p.capital}</td><td>${p.island}</td><td class="num">${fmt(p.pop, 0)}</td><td class="num">${fmt((p.pop / 283500) * 100, 1)}%</td></tr>`).join('');
  return `
  <h1>Provinces</h1>
  <p class="lede">38 provinces, from West Java's 50 million people to South Papua's half million. Search by province or capital, filter by island group, and sort the table.</p>
  <form class="controls" id="region-controls">
    <label>Search <input type="search" name="q" value="${state.q || ''}" placeholder="e.g. Bandung or Bali"></label>
    <label>Island group <select name="island">${['All islands', 'Java', 'Sumatra', 'Kalimantan', 'Sulawesi', 'Nusa Tenggara', 'Bali', 'Maluku', 'Papua'].map((n) => `<option${n === island ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Sort by <select name="sort"><option value="pop"${sort === 'pop' ? ' selected' : ''}>Population</option><option value="name"${sort === 'name' ? ' selected' : ''}>Name</option></select></label>
    <button type="submit">Apply</button>
  </form>
  <p class="summary">${rows.length} provinces shown · combined population ${fmt(total / 1000, 1)} million</p>
  <div class="tablewrap"><table class="data"><thead><tr><th class="num">#</th><th>Province</th><th>Capital</th><th>Island group</th><th class="num">Population (thousands)</th><th class="num">Share</th></tr></thead><tbody>${body || '<tr><td colspan="6">No province matches that search.</td></tr>'}</tbody></table></div>
  <p class="source">Source: BPS mid-year population estimates, 2024 (thousands, rounded). Shares use the national total of 283.5 million.</p>`;
}

export function renderExplorer(state) {
  const ind = indicatorById(state.indicator || 'population');
  const options = INDICATORS.map((d) => `<option value="${d.id}"${d.id === ind.id ? ' selected' : ''}>${d.name}</option>`).join('');
  const latest = ind.series[ind.series.length - 1];
  const first = ind.series[0];
  const change = latest - first;
  return `
  <h1>Data explorer</h1>
  <p class="lede">Every headline series on one page. Choose an indicator to see its chart, its full table, and a CSV download of the exact numbers shown.</p>
  <form class="controls" id="explorer-controls">
    <label>Indicator <select name="i">${options}</select></label>
    <button type="submit">Show</button>
    <button type="button" id="csv-btn">Download CSV</button>
  </form>
  <section class="panel">
    <h2>${ind.name}</h2>
    <p class="bigline">${fmt(latest, ind.decimals)} <span>${ind.unit}, 2024</span> · ${change >= 0 ? '+' : ''}${fmt(change, ind.decimals)} since 2015</p>
    ${lineChart(YEARS, ind.series, ind.decimals, ind.unit)}
    <p>${ind.blurb}</p>
    ${indicatorTable(ind)}
    <p class="source">Source: ${ind.source}.</p>
  </section>
  <section class="panel">
    <h2>All indicators at a glance</h2>
    <ul class="linklist">${INDICATORS.map((d) => `<li><a href="#/indicator/${d.id}">${d.name}</a> — ${fmt(d.series[d.series.length - 1], d.decimals)} ${d.unit} (2024)</li>`).join('')}</ul>
  </section>`;
}

export function renderIndicator(id) {
  const ind = indicatorById(id);
  return `
  <p class="crumb"><a href="#/explorer">Data explorer</a> / ${ind.name}</p>
  <h1>${ind.name}</h1>
  <p class="bigline">${fmt(ind.series[ind.series.length - 1], ind.decimals)} <span>${ind.unit}, 2024</span></p>
  <section class="panel">
    ${lineChart(YEARS, ind.series, ind.decimals, ind.unit)}
    <p>${ind.blurb}</p>
    ${indicatorTable(ind)}
    <p class="source">Source: ${ind.source}. Figures are annual; the change column is the difference from the previous year in the same unit.</p>
  </section>
  <p><a href="#/explorer">Back to the data explorer</a> · <a href="#/">Overview</a></p>`;
}

export function renderAbout() {
  return `
  <h1>About NusaStats</h1>
  <p class="lede">NusaStats is an independent reader of Indonesia's official statistics: the same published figures, organised so a visitor can find, compare and reuse them in minutes.</p>
  <section class="panel">
    <h2>Where the numbers come from</h2>
    <ul class="linklist">
      <li>Population, poverty, labour and prices: BPS (Statistics Indonesia) releases, 2024.</li>
      <li>GDP, growth and sector shares: BPS national accounts, 2024.</li>
      <li>Life expectancy and age structure: BPS population projections, 2024.</li>
    </ul>
    <p>Every chart and table on this site names its source and year. Figures are rounded for display; the CSV download in the <a href="#/explorer">data explorer</a> carries the same values the tables show.</p>
  </section>
  <section class="panel">
    <h2>How to use this site</h2>
    <p>Start from the <a href="#/">overview</a> for the six headline indicators, open <a href="#/economy">Economy</a> or <a href="#/people">People</a> for the story behind them, browse <a href="#/regions">provinces</a> to compare regions, or go straight to the <a href="#/explorer">data explorer</a> for tables and downloads. The site works offline: all data is embedded in its own files.</p>
  </section>`;
}
