export function initComparePlants() {
  const root = document.getElementById('compare-root');
  if (!root) return;

  const plants = JSON.parse(root.dataset.plants || '[]');
  const lang = root.dataset.lang || 'pl';
  const baseUrl = root.dataset.baseUrl || '/';

  const emptyBox = document.getElementById('compare-empty');
  const contentBox = document.getElementById('compare-content');
  const summaryBox = document.getElementById('compare-summary');
  const tableEl = document.getElementById('compare-table');
  const clearBtn = document.getElementById('btn-clear-compare');

  function getSlugs() {
    try {
      return JSON.parse(localStorage.getItem('ea_compare_plants') || '[]');
    } catch {
      return [];
    }
  }

  function removeSlug(slug) {
    const updated = getSlugs().filter((s) => s !== slug);
    localStorage.setItem('ea_compare_plants', JSON.stringify(updated));
    window.dispatchEvent(new Event('ea-compare-updated'));
    render();
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      localStorage.setItem('ea_compare_plants', '[]');
      window.dispatchEvent(new Event('ea-compare-updated'));
      render();
    });
  }

  function calcOverlap(items, minKey, maxKey, unit) {
    const mins = items.map((i) => i[minKey]).filter((v) => v !== null && v !== undefined);
    const maxs = items.map((i) => i[maxKey]).filter((v) => v !== null && v !== undefined);
    if (!mins.length || !maxs.length) return { ok: true, text: '—' };

    const commonMin = Math.max(...mins);
    const commonMax = Math.min(...maxs);

    if (commonMin <= commonMax) {
      return { ok: true, text: `${commonMin} – ${commonMax} ${unit}`.trim() };
    }
    return {
      ok: false,
      text: lang === 'pl' ? 'Brak wspólnego zakresu!' : 'No overlapping range!',
    };
  }

  function render() {
    const slugs = getSlugs();
    const selected = slugs
      .map((s) => plants.find((p) => p.Slug === s))
      .filter(Boolean);

    if (selected.length === 0) {
      emptyBox.style.display = 'block';
      contentBox.style.display = 'none';
      return;
    }

    emptyBox.style.display = 'none';
    contentBox.style.display = 'block';

    // Obliczanie wspólnych parametrów (kompatybilności)
    const tempOverlap = calcOverlap(selected, 'Temp_Min_C', 'Temp_Max_C', '°C');
    const phOverlap = calcOverlap(selected, 'pH_Min', 'pH_Max', '');
    const ghOverlap = calcOverlap(selected, 'GH_Min_dGH', 'GH_Max_dGH', 'dGH');
    const maxLitraz = Math.max(...selected.map((p) => p.Min_Litraz_L || 0));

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
      <div class="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
        <div class="text-xs opacity-75">${lang === 'pl' ? 'Wymagany min. litraż' : 'Min. tank volume'}</div>
        <div class="font-bold text-sm mt-0.5">${maxLitraz > 0 ? maxLitraz + ' L' : '—'}</div>
      </div>
    `;

    const rows = [
      { label: lang === 'pl' ? 'Nazwa potoczna' : 'Common name', get: (p) => (lang === 'en' ? p.Nazwa_EN || p.Nazwa_PL : p.Nazwa_PL) || '—' },
      { label: lang === 'pl' ? 'Plan w akwarium' : 'Placement', get: (p) => p.Plan_Akwarium || '—' },
      { label: lang === 'pl' ? 'Typ wzrostu' : 'Growth type', get: (p) => p.Typ_Wzrostu || '—' },
      { label: lang === 'pl' ? 'Trudność' : 'Difficulty', get: (p) => p.Trudnosc || '—' },
      { label: lang === 'pl' ? 'Wysokość (cm)' : 'Height (cm)', get: (p) => (p.Wysokosc_Min_Cm && p.Wysokosc_Max_Cm ? `${p.Wysokosc_Min_Cm} – ${p.Wysokosc_Max_Cm}` : '—') },
      { label: lang === 'pl' ? 'Oświetlenie' : 'Lighting', get: (p) => p.Oswietlenie_Poziom || '—' },
      { label: 'CO2', get: (p) => p.CO2_Wymagania || '—' },
      { label: lang === 'pl' ? 'Temperatura (°C)' : 'Temperature (°C)', get: (p) => (p.Temp_Min_C && p.Temp_Max_C ? `${p.Temp_Min_C} – ${p.Temp_Max_C}` : '—') },
      { label: 'pH', get: (p) => (p.pH_Min && p.pH_Max ? `${p.pH_Min} – ${p.pH_Max}` : '—') },
      { label: 'GH (dGH)', get: (p) => (p.GH_Min_dGH && p.GH_Max_dGH ? `${p.GH_Min_dGH} – ${p.GH_Max_dGH}` : '—') },
      { label: lang === 'pl' ? 'Tempo wzrostu' : 'Growth rate', get: (p) => p.Tempo_Wzrostu || '—' },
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

    document.querySelectorAll('.remove-compare-btn').forEach((btn) => {
      btn.addEventListener('click', () => removeSlug(btn.dataset.remove));
    });
  }

  render();
}
