// Router and control wiring for NusaStats. Hash routes keep every page reachable
// by a link while the site stays plain static files.

import { renderOverview, renderEconomy, renderPeople, renderRegions, renderExplorer, renderIndicator, renderAbout, indicatorById } from './views.js';
import { YEARS } from './data.js';

const app = document.getElementById('app');

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query || '');
  return { parts: path.split('/').filter(Boolean), params };
}

function setActiveNav(route) {
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('on', a.dataset.route === route);
  });
}

function wireRegionControls(params) {
  const form = document.getElementById('region-controls');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const next = new URLSearchParams();
    if (data.get('q')) next.set('q', data.get('q'));
    next.set('island', data.get('island'));
    next.set('sort', data.get('sort'));
    location.hash = `#/regions?${next.toString()}`;
  });
  void params;
}

function wireExplorerControls() {
  const form = document.getElementById('explorer-controls');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    location.hash = `#/explorer?i=${data.get('i')}`;
  });
  const csvButton = document.getElementById('csv-btn');
  if (csvButton) {
    csvButton.addEventListener('click', () => {
      const ind = indicatorById(new FormData(form).get('i'));
      const lines = [`year,${ind.id} (${ind.unit})`];
      YEARS.forEach((yr, i) => lines.push(`${yr},${ind.series[i]}`));
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nusastats-${ind.id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}

function render() {
  const { parts, params } = parseHash();
  const route = parts[0] || '';
  let html;
  if (route === '') html = renderOverview();
  else if (route === 'economy') html = renderEconomy({ indicator: params.get('i'), range: params.get('r') });
  else if (route === 'people') html = renderPeople();
  else if (route === 'regions') html = renderRegions({ q: params.get('q'), island: params.get('island'), sort: params.get('sort') });
  else if (route === 'explorer') html = renderExplorer({ indicator: params.get('i') });
  else if (route === 'indicator') html = renderIndicator(parts[1]);
  else if (route === 'about') html = renderAbout();
  else html = renderOverview();
  app.innerHTML = html;
  setActiveNav(route === '' ? 'home' : route);
  wireRegionControls(params);
  wireExplorerControls();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
