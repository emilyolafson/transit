// ===== NYC Transit Routes — App Logic =====

// --- Subway line colors ---
const LINE_COLORS = {
  '1': '#ee352e', '2': '#ee352e', '3': '#ee352e',
  '4': '#00933c', '5': '#00933c', '6': '#00933c',
  '7': '#b933ad',
  'A': '#0039a6', 'C': '#0039a6', 'E': '#0039a6',
  'B': '#ff6319', 'D': '#ff6319', 'F': '#ff6319', 'M': '#ff6319',
  'G': '#6cbe45',
  'J': '#996633', 'Z': '#996633',
  'L': '#a7a9ac',
  'N': '#fccc0a', 'Q': '#fccc0a', 'R': '#fccc0a', 'W': '#fccc0a',
  'S': '#808183',
};

const DARK_TEXT_LINES = new Set(['N', 'Q', 'R', 'W']);

// --- Weather state ---
let weatherState = 'unknown';
let weatherDescription = '';

function getWalkEmoji() {
  switch (weatherState) {
    case 'rainy': return '☔';
    case 'snowy': return '⛄';
    case 'sunny': return '🌞';
    case 'cloudy': return '🚶';
    default: return '🚶';
  }
}

function classifyWeatherCode(code) {
  if (code === 0) return { state: 'sunny', desc: 'Clear sky' };
  if (code <= 3) return { state: 'cloudy', desc: 'Partly cloudy' };
  if (code <= 48) return { state: 'cloudy', desc: 'Foggy' };
  if (code <= 67) return { state: 'rainy', desc: 'Rain' };
  if (code <= 77) return { state: 'snowy', desc: 'Snow' };
  if (code <= 82) return { state: 'rainy', desc: 'Showers' };
  if (code <= 99) return { state: 'rainy', desc: 'Thunderstorm' };
  return { state: 'unknown', desc: '' };
}

async function fetchWeather() {
  try {
    const resp = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m,weather_code,precipitation&temperature_unit=fahrenheit&timezone=auto'
    );
    const data = await resp.json();
    const code = data.current.weather_code;
    const temp = Math.round(data.current.temperature_2m);
    const classified = classifyWeatherCode(code);
    weatherState = classified.state;
    weatherDescription = `${classified.desc}, ${temp}°F`;
    updateWeatherUI();
    if (currentVariants.length > 0) renderAll();
  } catch {
    weatherState = 'unknown';
    weatherDescription = '';
  }
}

function updateWeatherUI() {
  const legendWeather = document.getElementById('legend-weather');
  const legendWalkIcon = document.getElementById('legend-walk-icon');
  if (legendWeather && weatherDescription) {
    let icon = '';
    switch (weatherState) {
      case 'sunny': icon = '☀️'; break;
      case 'cloudy': icon = '☁️'; break;
      case 'rainy': icon = '🌧️'; break;
      case 'snowy': icon = '❄️'; break;
      default: icon = ''; break;
    }
    legendWeather.textContent = `${icon} NYC: ${weatherDescription}`;
  }
  if (legendWalkIcon) {
    legendWalkIcon.textContent = getWalkEmoji();
  }
}

// --- Demo route templates ---
const ROUTE_TEMPLATES = [
  {
    id: 'route-a',
    from: 'Union Square',
    to: 'JFK Airport',
    baseOffset: -8,
    segments: [
      { type: 'walk', duration: 3 },
      { type: 'train', line: '4', from: '14 St – Union Sq', to: 'Fulton St', duration: 12 },
      { type: 'transfer', duration: 4 },
      { type: 'train', line: 'A', from: 'Fulton St', to: 'Howard Beach – JFK', duration: 42 },
      { type: 'walk', duration: 5 },
    ],
  },
  {
    id: 'route-b',
    from: 'Union Square',
    to: 'JFK Airport',
    baseOffset: -3,
    segments: [
      { type: 'walk', duration: 3 },
      { type: 'train', line: 'L', from: '14 St – Union Sq', to: 'Broadway Junction', duration: 22 },
      { type: 'transfer', duration: 3 },
      { type: 'train', line: 'A', from: 'Broadway Junction', to: 'Howard Beach – JFK', duration: 25 },
      { type: 'walk', duration: 5 },
    ],
  },
  {
    id: 'route-c',
    from: 'Union Square',
    to: 'JFK Airport',
    baseOffset: 2,
    segments: [
      { type: 'walk', duration: 4 },
      { type: 'train', line: 'Q', from: '14 St – Union Sq', to: 'Atlantic Av – Barclays', duration: 14 },
      { type: 'transfer', duration: 5 },
      { type: 'train', line: 'A', from: 'Atlantic Av – Barclays', to: 'Howard Beach – JFK', duration: 35 },
      { type: 'walk', duration: 6 },
    ],
  },
  {
    id: 'route-d',
    from: 'Union Square',
    to: 'JFK Airport',
    baseOffset: 7,
    segments: [
      { type: 'walk', duration: 5 },
      { type: 'train', line: 'F', from: '14 St', to: 'Jay St – MetroTech', duration: 16 },
      { type: 'transfer', duration: 6 },
      { type: 'train', line: 'A', from: 'Jay St – MetroTech', to: 'Howard Beach – JFK', duration: 38 },
      { type: 'walk', duration: 4 },
    ],
  },
  {
    id: 'route-e',
    from: 'Union Square',
    to: 'JFK Airport',
    baseOffset: 12,
    segments: [
      { type: 'walk', duration: 2 },
      { type: 'train', line: '6', from: '14 St – Union Sq', to: 'Brooklyn Bridge', duration: 8 },
      { type: 'transfer', duration: 5 },
      { type: 'train', line: 'J', from: 'Chambers St', to: 'Sutphin Blvd', duration: 40 },
      { type: 'walk', duration: 8 },
    ],
  },
];

// --- Time helpers ---
function minutesToTime(totalMinutes) {
  let m = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const min = m % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${String(min).padStart(2, '0')} ${ampm}`;
}

function minutesToTimeShort(totalMinutes) {
  let m = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const min = m % 60;
  const ampm = h >= 12 ? 'p' : 'a';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${String(min).padStart(2, '0')}${ampm}`;
}

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function totalDuration(segments) {
  return segments.reduce((sum, s) => sum + s.duration, 0);
}

// --- Generate route variants with staggered times ---
function generateVariants(templates, targetMinutes, mode, bufferMin) {
  const variants = [];

  templates.forEach(template => {
    const dur = totalDuration(template.segments);
    const offset = template.baseOffset;

    let departMin;
    if (mode === 'arrive') {
      departMin = targetMinutes - dur + offset;
    } else {
      departMin = targetMinutes + offset;
    }

    const arriveMin = departMin + dur;

    let inWindow;
    if (mode === 'arrive') {
      inWindow = arriveMin >= targetMinutes - bufferMin && arriveMin <= targetMinutes + bufferMin;
    } else {
      inWindow = departMin >= targetMinutes - bufferMin && departMin <= targetMinutes + bufferMin;
    }
    if (!inWindow) return;

    let clock = departMin;
    const timedSegments = template.segments.map(seg => {
      const start = clock;
      clock += seg.duration;
      return { ...seg, startMin: start, endMin: clock };
    });

    let diff;
    if (mode === 'arrive') {
      diff = arriveMin - targetMinutes;
    } else {
      diff = departMin - targetMinutes;
    }

    variants.push({
      id: `${template.id}-${departMin}`,
      templateId: template.id,
      from: template.from,
      to: template.to,
      departMin,
      arriveMin,
      duration: dur,
      segments: timedSegments,
      diff,
    });
  });

  if (mode === 'arrive') {
    variants.sort((a, b) => a.arriveMin - b.arriveMin);
  } else {
    variants.sort((a, b) => a.departMin - b.departMin);
  }

  return variants.slice(0, 5);
}

// --- DOM refs ---
const fromInput = document.getElementById('from-input');
const toInput = document.getElementById('to-input');
const swapBtn = document.getElementById('swap-btn');
const modeBtns = document.querySelectorAll('.mode-btn');
const timeInput = document.getElementById('time-input');
const bufferSelect = document.getElementById('buffer-select');
const searchBtn = document.getElementById('search-btn');
const resultsSection = document.getElementById('results');
const routeCardsEl = document.getElementById('route-cards');
const pathsScroll = document.getElementById('paths-scroll');

let currentMode = 'depart';
let currentVariants = [];
let selectedVariantId = null;

// --- Events ---
swapBtn.addEventListener('click', () => {
  const tmp = fromInput.value;
  fromInput.value = toInput.value;
  toInput.value = tmp;
});

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
  });
});

searchBtn.addEventListener('click', runSearch);
fromInput.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });
toInput.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });

// Pre-fill
fromInput.value = 'Union Square';
toInput.value = 'JFK Airport';

// --- Search ---
function runSearch() {
  const targetMin = timeToMinutes(timeInput.value);
  const buffer = parseInt(bufferSelect.value, 10);

  currentVariants = generateVariants(ROUTE_TEMPLATES, targetMin, currentMode, buffer);
  selectedVariantId = currentVariants.length > 0 ? currentVariants[0].id : null;

  renderAll();
  resultsSection.classList.add('visible');
}

function renderAll() {
  renderPaths();
  renderRouteCards();
}

// --- Render all path rows (time-axis aligned) ---
function renderPaths() {
  pathsScroll.innerHTML = '';
  if (currentVariants.length === 0) return;

  const targetMin = timeToMinutes(timeInput.value);

  // Shared time axis
  let globalMin = Infinity;
  let globalMax = -Infinity;
  currentVariants.forEach(v => {
    if (v.departMin < globalMin) globalMin = v.departMin;
    if (v.arriveMin > globalMax) globalMax = v.arriveMin;
  });
  globalMin -= 5;
  globalMax += 5;
  const timeSpan = globalMax - globalMin;

  const pct = (min) => ((min - globalMin) / timeSpan) * 100;

  // Time axis with ticks — the target time gets a special styled tick
  const axisEl = document.createElement('div');
  axisEl.className = 'time-axis';

  const tickStart = Math.ceil(globalMin / 10) * 10;
  const tickEnd = Math.floor(globalMax / 10) * 10;
  for (let t = tickStart; t <= tickEnd; t += 10) {
    // Skip if too close to target time (to avoid overlap)
    if (Math.abs(t - targetMin) > 4) {
      const tick = document.createElement('div');
      tick.className = 'time-axis-tick';
      tick.style.left = pct(t) + '%';
      tick.textContent = minutesToTimeShort(t);
      axisEl.appendChild(tick);
    }
  }

  // Target time — just a blue ▼ tick, no extra text
  const targetTick = document.createElement('div');
  targetTick.className = 'time-axis-tick target-tick';
  targetTick.style.left = pct(targetMin) + '%';
  targetTick.textContent = '▼';
  axisEl.appendChild(targetTick);

  pathsScroll.appendChild(axisEl);

  const walkEmoji = getWalkEmoji();

  // Container for the route rows — the ref line lives inside this
  const rowsContainer = document.createElement('div');
  rowsContainer.style.position = 'relative';

  // Build each route row
  currentVariants.forEach(variant => {
    const row = document.createElement('div');
    row.className = 'path-row' + (variant.id === selectedVariantId ? ' selected' : '');
    row.addEventListener('click', () => {
      selectedVariantId = variant.id;
      renderAll();
    });

    // Left label
    const label = document.createElement('div');
    label.className = 'path-row-label';
    const trainLines = variant.segments.filter(s => s.type === 'train').map(s => s.line).join(' → ');
    label.innerHTML = `
      <div class="path-row-label__duration">${variant.duration} min · ${trainLines}</div>
    `;
    row.appendChild(label);

    // Track area
    const track = document.createElement('div');
    track.className = 'path-row-track';

    // Departure time label
    const departLabel = document.createElement('div');
    departLabel.className = 'track-time-label depart-label';
    departLabel.style.left = pct(variant.departMin) + '%';
    departLabel.textContent = minutesToTimeShort(variant.departMin);
    track.appendChild(departLabel);

    // Arrival time label
    const arriveLabel = document.createElement('div');
    arriveLabel.className = 'track-time-label arrive-label';
    arriveLabel.style.left = pct(variant.arriveMin) + '%';
    arriveLabel.textContent = minutesToTimeShort(variant.arriveMin);
    track.appendChild(arriveLabel);

    // Segment bars
    variant.segments.forEach(seg => {
      const bar = document.createElement('div');
      bar.className = 'seg-bar';
      bar.style.left = pct(seg.startMin) + '%';
      bar.style.width = (pct(seg.endMin) - pct(seg.startMin)) + '%';

      if (seg.type === 'train') {
        bar.style.background = LINE_COLORS[seg.line] || '#888';
        const badge = document.createElement('div');
        badge.className = 'seg-badge';
        const bg = LINE_COLORS[seg.line] || '#888';
        const tc = DARK_TEXT_LINES.has(seg.line) ? '#1a1a2e' : '#fff';
        badge.innerHTML = `<span class="line-pill" style="background:${bg};color:${tc}">${seg.line}</span><span class="seg-dur">${seg.duration}m</span>`;
        bar.appendChild(badge);
      } else if (seg.type === 'walk') {
        bar.classList.add('walk');
        const badge = document.createElement('div');
        badge.className = 'seg-badge';
        badge.innerHTML = `<span class="seg-emoji">${walkEmoji}</span><span class="seg-dur">${seg.duration}m</span>`;
        bar.appendChild(badge);
      } else {
        bar.classList.add('transfer');
        const badge = document.createElement('div');
        badge.className = 'seg-badge';
        badge.innerHTML = `<span class="seg-emoji">🕐</span><span class="seg-dur">${seg.duration}m</span>`;
        bar.appendChild(badge);
      }
      track.appendChild(bar);
    });

    // Origin dot
    const originDot = document.createElement('div');
    originDot.className = 'track-dot origin-dot';
    originDot.style.left = pct(variant.departMin) + '%';
    track.appendChild(originDot);

    // Destination dot
    const destDot = document.createElement('div');
    destDot.className = 'track-dot dest-dot';
    destDot.style.left = pct(variant.arriveMin) + '%';
    track.appendChild(destDot);

    // Transfer dots
    variant.segments.forEach((seg, i) => {
      if (i > 0 && (seg.type === 'train' || seg.type === 'transfer')) {
        const dot = document.createElement('div');
        dot.className = 'track-dot transfer-dot';
        dot.style.left = pct(seg.startMin) + '%';
        track.appendChild(dot);
      }
    });

    row.appendChild(track);
    rowsContainer.appendChild(row);
  });

  pathsScroll.appendChild(rowsContainer);

  // No dashed line — the blue ▼ tick on the axis is enough
}

// --- Render route cards ---
function renderRouteCards() {
  routeCardsEl.innerHTML = '';

  if (currentVariants.length === 0) {
    routeCardsEl.innerHTML = '<p style="text-align:center;color:#6b7280;padding:24px;">No routes found. Try adjusting the time or buffer.</p>';
    return;
  }

  const walkEmoji = getWalkEmoji();

  currentVariants.forEach(variant => {
    const card = document.createElement('div');
    card.className = 'route-card' + (variant.id === selectedVariantId ? ' selected' : '');

    let bufferHtml = '';
    if (variant.diff === 0) {
      bufferHtml = `<span class="route-card__buffer buffer-exact">On time</span>`;
    } else if (variant.diff < 0) {
      bufferHtml = `<span class="route-card__buffer buffer-early">${Math.abs(variant.diff)} min early</span>`;
    } else {
      bufferHtml = `<span class="route-card__buffer buffer-late">${variant.diff} min late</span>`;
    }

    const lines = variant.segments
      .filter(s => s.type === 'train')
      .map(s => {
        const bg = LINE_COLORS[s.line] || '#888';
        const textColor = DARK_TEXT_LINES.has(s.line) ? '#1a1a2e' : '#fff';
        return `<span class="line-badge" style="background:${bg};color:${textColor}">${s.line}</span>`;
      });

    const walkTotal = variant.segments.filter(s => s.type === 'walk').reduce((sum, s) => sum + s.duration, 0);

    card.innerHTML = `
      <div class="route-card__times">
        <span class="route-card__depart">${minutesToTime(variant.departMin)}</span>
        <span class="route-card__arrow">&rarr;</span>
        <span class="route-card__arrive">${minutesToTime(variant.arriveMin)}</span>
      </div>
      <div class="route-card__meta">
        <span class="route-card__duration">${variant.duration} min &middot; ${walkEmoji} ${walkTotal} min walk</span>
        ${bufferHtml}
      </div>
      <div class="route-card__lines">
        ${lines.join('')}
      </div>
    `;

    card.addEventListener('click', () => {
      selectedVariantId = variant.id;
      renderAll();
    });

    routeCardsEl.appendChild(card);
  });
}

// --- Init ---
window.addEventListener('DOMContentLoaded', () => {
  fetchWeather();
  runSearch();
});
