export function initComparePlants() {
  const root = document.getElementById('compare-root');
  if (!root) return;

  const allPlants = JSON.parse(root.dataset.plants || '[]');
  const lang = root.dataset.lang || 'pl';
  const baseUrl = root.dataset.baseUrl || '';

  const emptyBox = document.getElementById('compare-empty');
  const contentBox = document.getElementById('compare-content');
  const summaryBox = document.getElementById('compare-summary');
  const tableEl = document.getElementById('compare-table');
  const clearBtn = document.getElementById('btn-clear-compare');

  const getSlugs = () => {
    try {
      return JSON.parse(localStorage.getItem('ea_compare_plants') || '[]');
    } catch (e) {
      return [];
    }
  };

  const setSlugs = (list) => {
    localStorage.setItem('ea_compare_plants', JSON.stringify(list));
    window.dispatchEvent(new Event('ea-compare-updated'));
  };

  const fmtRange = (min, max, unit = '') => {
    if (min !== null && min !== undefined && max !== null && max !== undefined) {
      return min === max ? `${min} ${unit}`.trim() : `${min} – ${max} ${unit}`.trim();
    }
    if (min !== null && min !== undefined) return `${lang === 'pl' ? 'od' : 'from'} ${min} ${unit}`.trim();
    if (max !== null && max !== undefined) return `${lang === 'pl' ? 'do' : 'up to'} ${max} ${unit}`.trim();
    return '—';
  };

  const calcOverlap = (items, minKey, maxKey, unit) => {
    const valid = items.filter((p) => p[minKey] !== null && p[maxKey] !== null);
    if (valid.length === 0) return { ok: true, text: '—' };
    const maxOfMins = Math.max(...valid.map((p) => p[minKey]));
    const minOfMaxs = Math.min(...valid.map((p) => p[maxKey]));
    if (maxOfMins <= minOfMaxs) {
      return { ok: true, text: `${maxOfMins} – ${minOfMaxs} ${unit}`.trim() };
    }
    return {
      ok: false,
      text: lang === 'pl' ? 'Brak wspólnego zakresu!' : 'No overlapping range!',
    };
  };

  function render() {
    const slugs = getSlugs();
    const selected = slugs.map((s) => allPlants.find((p) => p.Slug === s)).filter(Boolean);

    if (selected.length === 0) {
      emptyBox.style.display = 'block';
      contentBox.style.display = 'none';
      return;
    }

    emptyBox.style.display = 'none';
    contentBox.style.display = 'block';

    const tempOverlap = calcOverlap(selected, 'Temp_Min_C', 'Temp_Max_C', '°C');
    const phOverlap = calcOverlap(selected, 'pH_Min', 'pH_Max', '');
    const ghOverlap = calcOverlap(selected, 'GH_Min_dGH', 'GH_Max_dGH', 'dGH');
    const khOverlap = calcOverlap(selected, 'KH_Min_dKH', 'KH_Max_dKH', 'dKH');
    const maxLitraz = Math.max(0, ...selected.map((p) => Number(p.Min_Litraz_L) || 0));

    const badge = (res, label) => `
      <div class="p-3 rounded-lg border ${
        res.ok
          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
          : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800/70 text-red-900 dark:text-red-200'
      }">
        <div class="text-xs opacity-75">${label}</div>
        <div class="font-bold text-sm mt-0.5">${res.text}</div>
      </div>
    `;

    summaryBox.innerHTML = `
      ${badge(tempOverlap, lang === 'pl' ? 'Wspólna temperatura' : 'Common temperature')}
      ${badge(phOverlap, lang === 'pl' ? 'Wspólne pH' : 'Common pH')}
      ${badge(ghOverlap, lang === 'pl' ? 'Wspólne GH' : 'Common GH')}
      ${badge(khOverlap, lang === 'pl' ? 'Wspólne KH' : 'Common KH')}
      <div class="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
        <div class="text-xs opacity-75">${lang === 'pl' ? 'Wymagany min. litraż' : 'Min. tank volume'}</div>
        <div class="font-bold text-sm mt-0.5">${maxLitraz > 0 ? maxLitraz + ' L' : '—'}</div>
      </div>
    `;

    const rows = [
      { label: lang === 'pl' ? 'Nazwa potoczna' : 'Common name', get: (p) => (lang === 'en' ? (p.Nazwa_EN || p.Nazwa_PL) : p.Nazwa_PL) || '—' },
      { label: lang === 'pl' ? 'Rodzina botaniczna' : 'Botanical family', get: (p) => p.Rodzina_Botaniczna || '—' },
      { label: lang === 'pl' ? 'Plan w akwarium' : 'Placement', get: (p) => p.Plan_Akwarium || '—' },
      { label: lang === 'pl' ? 'Typ wzrostu' : 'Growth type', get: (p) => p.Typ_Wzrostu || '—' },
      { label: lang === 'pl' ? 'Kolor liści' : 'Leaf color', get: (p) => p.Kolor_Lisci || '—' },
      { label: lang === 'pl' ? 'Trudność' : 'Difficulty', get: (p) => p.Trudnosc || '—' },
      { label: lang === 'pl' ? 'Min. litraż' : 'Min. volume', get: (p) => (p.Min_Litraz_L ? `${p.Min_Litraz_L} L` : '—') },
      { label: lang === 'pl' ? 'Wysokość' : 'Height', get: (p) => fmtRange(p.Wysokosc_Min_Cm, p.Wysokosc_Max_Cm, 'cm') },
      { label: lang === 'pl' ? 'Szerokość' : 'Width', get: (p) => fmtRange(p.Szerokosc_Min_Cm, p.Szerokosc_Max_Cm, 'cm') },
      { label: lang === 'pl' ? 'Oświetlenie' : 'Lighting', get: (p) => p.Oswietlenie_Poziom || '—' },
      { label: 'CO2', get: (p) => (p.CO2_Wymagania || '—') + (p.CO2_Min_mg_l || p.CO2_Max_mg_l ? ` (${fmtRange(p.CO2_Min_mg_l, p.CO2_Max_mg_l, 'mg/l')})` : '') },
      { label: lang === 'pl' ? 'Temperatura' : 'Temperature', get: (p) => fmtRange(p.Temp_Min_C, p.Temp_Max_C, '°C') },
      { label: 'pH', get: (p) => fmtRange(p.pH_Min, p.pH_Max) },
      { label: 'GH', get: (p) => fmtRange(p.GH_Min_dGH, p.GH_Max_dGH, 'dGH') },
      { label: 'KH', get: (p) => fmtRange(p.KH_Min_dKH, p.KH_Max_dKH, 'dKH') },
      { label: 'NO3', get: (p) => fmtRange(p.NO3_Min, p.NO3_Max, 'mg/l') },
      { label: 'PO4', get: (p) => fmtRange(p.PO4_Min, p.PO4_Max, 'mg/l') },
      { label: lang === 'pl' ? 'Potas (K)' : 'Potassium (K)', get: (p) => fmtRange(p.K_Min, p.K_Max, 'mg/l') },
      { label: lang === 'pl' ? 'Żelazo (Fe)' : 'Iron (Fe)', get: (p) => fmtRange(p.Fe_Min, p.Fe_Max, 'mg/l') },
    ];

    let html = '<thead><tr class="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">';
    html += `<th class="p-3 text-left text-xs font-bold text-slate-600 dark:text-slate-300 w-44">${lang === 'pl' ? 'Parametr' : 'Parameter'}</th>`;
    selected.forEach((p) => {
      html += `
        <th class="p-3 text-left min-w-48">
          <div class="flex items-start justify-between gap-2">
            <a href="${baseUrl}/${lang}/rosliny/${p.Slug}/" class="font-bold italic text-emerald-800 dark:text-emerald-400 hover:underline text-sm">${p.Nazwa_Lacinska}</a>
            <button type="button" data-remove="${p.Slug}" class="remove-compare-btn text-slate-400 hover:text-red-500 text-xs font-bold px-1" title="Usuń">✕</button>
          </div>
        </th>
      `;
    });
    html += '</tr></thead><tbody class="divide-y divide-slate-200 dark:divide-slate-800 text-sm">';

    rows.forEach((r) => {
      html += `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40"><td class="p-3 font-medium text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/40">${r.label}</td>`;
      selected.forEach((p) => {
        html += `<td class="p-3 text-slate-800 dark:text-slate-200">${r.get(p)}</td>`;
      });
      html += '</tr>';
    });

    html += '</tbody>';
    tableEl.innerHTML = html;

    tableEl.querySelectorAll('.remove-compare-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slugToRemove = btn.dataset.remove;
        setSlugs(getSlugs().filter((s) => s !== slugToRemove));
        render();
      });
    });
  }

  clearBtn?.addEventListener('click', () => {
    setSlugs([]);
    render();
  });

  render();
}
