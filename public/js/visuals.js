// Visuels pédagogiques générés en SVG ou en HTML (aucune image externe).
window.CE1_VISUALS = (() => {
  const { escapeHtml } = window.CE1;
  const FRAC_ON = '#3FB59A';
  const FRAC_OFF = '#FFF3DC';
  const FRAC_LINE = '#7A5C3E';
  const BAR_COLORS = ['#FF8A5B', '#FFC94A', '#4EC5A5', '#5B9DF9', '#B18CFF'];

  function fractionSVG({ num, den, shape = 'pie' }) {
    const colored = Math.max(0, Math.min(den, num));
    const label = `figure partagée en ${den} parts égales, ${colored} part${colored > 1 ? 's' : ''} coloriée${colored > 1 ? 's' : ''}`;

    if (shape === 'bar') {
      const W = 420;
      const H = 92;
      const pad = 5;
      const segW = (W - pad * 2) / den;
      let rects = '';
      for (let i = 0; i < den; i += 1) {
        rects += `<rect x="${(pad + i * segW).toFixed(2)}" y="${pad}" width="${segW.toFixed(2)}" height="${H - pad * 2}" fill="${i < colored ? FRAC_ON : FRAC_OFF}" stroke="${FRAC_LINE}" stroke-width="3"/>`;
      }
      return `<svg viewBox="0 0 ${W} ${H}" class="vis vis-fraction vis-bar" role="img" aria-label="${label}">${rects}</svg>`;
    }

    const cx = 100;
    const cy = 100;
    const r = 86;
    let paths = '';
    if (den === 1) {
      paths = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colored ? FRAC_ON : FRAC_OFF}" stroke="${FRAC_LINE}" stroke-width="3"/>`;
    } else {
      for (let i = 0; i < den; i += 1) {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
        const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
        const x0 = cx + r * Math.cos(a0);
        const y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const large = (2 * Math.PI) / den > Math.PI ? 1 : 0;
        paths += `<path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${i < colored ? FRAC_ON : FRAC_OFF}" stroke="${FRAC_LINE}" stroke-width="3" stroke-linejoin="round"/>`;
      }
    }
    return `<svg viewBox="0 0 200 200" class="vis vis-fraction vis-pie" role="img" aria-label="${label}">${paths}</svg>`;
  }

  function clockSVG({ h, m }) {
    const cx = 100;
    const cy = 100;
    const hour = ((h % 12) + 12) % 12;
    const point = (angleDeg, len) => {
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      return [cx + len * Math.cos(rad), cy + len * Math.sin(rad)];
    };

    let ticks = '';
    for (let n = 1; n <= 12; n += 1) {
      const [x, y] = point(n * 30, 70);
      ticks += `<text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="800" fill="#4A372B">${n}</text>`;
    }

    const hourAngle = (hour + m / 60) * 30;
    const minAngle = m * 6;
    const [hx, hy] = point(hourAngle, 40);
    const [mx, my] = point(minAngle, 62);

    return `<svg viewBox="0 0 200 200" class="vis vis-clock" role="img" aria-label="horloge à aiguilles">
      <circle cx="${cx}" cy="${cy}" r="94" fill="#FFF9EF" stroke="#5B4636" stroke-width="6"/>
      ${ticks}
      <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#E8553F" stroke-width="9" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#2B6CB0" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="7" fill="#4A372B"/>
    </svg>`;
  }

  function shapeSVG(shape) {
    const fill = '#CBE8FF';
    const stroke = '#2B6CB0';
    const shapes = {
      carre: `<rect x="45" y="25" width="110" height="110" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="6"/>`,
      rectangle: `<rect x="22" y="38" width="156" height="84" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="6"/>`,
      triangle: `<polygon points="100,22 178,140 22,140" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`,
      'triangle-rectangle': `<polygon points="36,28 36,136 172,136" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/><path d="M36 110 H62 V136" fill="none" stroke="${stroke}" stroke-width="4"/>`,
      disque: `<circle cx="100" cy="80" r="62" fill="${fill}" stroke="${stroke}" stroke-width="6"/>`,
    };
    return `<svg viewBox="0 0 200 160" class="vis vis-shape" role="img" aria-label="figure géométrique">${shapes[shape] || ''}</svg>`;
  }

  function wordHTML({ parts }) {
    const colors = ['#E8553F', '#1E88B8', '#7B4FD6', '#1E9E6A'];
    const word = parts.join('');
    const spans = parts
      .map((part, i) => `<span style="color:${colors[i % colors.length]}">${escapeHtml(part)}</span>`)
      .join('');
    return `<div class="vis vis-word" role="img" aria-label="le mot ${escapeHtml(word)}">${spans}</div>`;
  }

  function columnHTML({ terms, op }) {
    const sign = op === '+' ? '+' : '−';
    const rows = terms
      .map((term, i) => `<div class="cc-row"><span class="cc-op">${i === terms.length - 1 ? sign : ''}</span><span>${term}</span></div>`)
      .join('');
    return `<div class="vis vis-column" role="img" aria-label="opération posée : ${terms.join(op === '+' ? ' plus ' : ' moins ')}">${rows}<div class="cc-line"></div></div>`;
  }

  function barChartSVG({ labels, values }) {
    const W = 460;
    const H = 292;
    const left = 44;
    const right = 14;
    const top = 16;
    const bottom = 48;
    const max = Math.max(1, ...values);
    const plotH = H - top - bottom;
    const plotW = W - left - right;
    let body = '';

    for (let v = 0; v <= max; v += 1) {
      const y = top + plotH - (v / max) * plotH;
      body += `<line x1="${left}" y1="${y.toFixed(1)}" x2="${W - right}" y2="${y.toFixed(1)}" stroke="${v === 0 ? '#5B4636' : '#E8DCC7'}" stroke-width="${v === 0 ? 2.5 : 1.5}"/>`;
      body += `<text x="${left - 8}" y="${(y + 5).toFixed(1)}" text-anchor="end" font-size="15" font-weight="700" fill="#5B4636">${v}</text>`;
    }

    const slot = plotW / values.length;
    const bw = slot * 0.56;
    values.forEach((val, i) => {
      const x = left + i * slot + (slot - bw) / 2;
      const bh = (val / max) * plotH;
      const y = top + plotH - bh;
      body += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${BAR_COLORS[i % BAR_COLORS.length]}" stroke="#3B2E25" stroke-width="2.5"/>`;
      body += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="17" font-weight="800" fill="#4A372B">${escapeHtml(labels[i])}</text>`;
    });

    return `<svg viewBox="0 0 ${W} ${H}" class="vis vis-chart" role="img" aria-label="diagramme en barres">${body}</svg>`;
  }

  function tableHTML({ cols, rows }) {
    const head = cols.map((col) => `<th scope="col">${escapeHtml(col)}</th>`).join('');
    const body = rows
      .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<th scope="row">${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`)).join('')}</tr>`)
      .join('');
    return `<div class="vis-table-wrap"><table class="vis vis-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  function render(visual) {
    if (!visual) return '';
    switch (visual.kind) {
      case 'fraction': return fractionSVG(visual);
      case 'clock': return clockSVG(visual);
      case 'shape': return shapeSVG(visual.shape);
      case 'word': return wordHTML(visual);
      case 'column': return columnHTML(visual);
      case 'barchart': return barChartSVG(visual);
      case 'table': return tableHTML(visual);
      default: return '';
    }
  }

  return { render, fractionSVG, clockSVG, shapeSVG, barChartSVG };
})();
