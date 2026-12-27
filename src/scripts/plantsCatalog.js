export function initPlantsCatalog() {
  const root = document.getElementById('plants-catalog-root');
  if (!root) return;

  const totalCount = root.dataset.totalCount || '0';
  const labelShown = root.dataset.labelShown || 'Wyświetlono';
  const labelOf = root.dataset.labelOf || 'z';
  const labelSpecies = root.dataset.labelSpecies || 'gatunków';

  const cards = Array.from(document.querySelectorAll('.plant-card'));
  const countEl = document.getElementById('results-count');
  let selectedTaxonomy = '';

  function matchToken(val, token) {
    if (!token) return true;
    return val.toLowerCase().includes(token.toLowerCase());
  }

  function applyFilters() {
    const q = document.getElementById('filter-search').value.trim().toLowerCase();
    const fPlan = document.getElementById('f-plan').value;
    const fTyp = document.getElementById('f-typ').value;
    const fTrudnosc = document.getElementById('f-trudnosc').value;
    const fSwiatlo = document.getElementById('f-swiatlo').value;
    const fCo2 = document.getElementById('f-co2').value;
    const verifiedOnly = document.getElementById('f-verified').checked;

    const uLitraz = parseFloat(document.getElementById('f-litraz').value);
    const uTemp = parseFloat(document.getElementById('f-temp').value);
    const uPh = parseFloat(document.getElementById('f-ph').value);
    const uGh = parseFloat(document.getElementById('f-gh').value);

    let visible = 0;

    cards.forEach((card) => {
      const d = card.dataset;
      let show = true;

      if (q && !d.latin.includes(q) && !d.common.includes(q)) show = false;
      if (show && !matchToken(d.plan, fPlan)) show = false;
      if (show && !matchToken(d.typ, fTyp)) show = false;
      if (show && !matchToken(d.trudnosc, fTrudnosc)) show = false;
      if (show && !matchToken(d.swiatlo, fSwiatlo)) show = false;
      if (show && fCo2 && d.co2 !== fCo2) show = false;
      if (show && verifiedOnly && d.status === 'Szkic_do_weryfikacji') show = false;

      if (show && selectedTaxonomy) {
        const tax = d.taxonomy || '';
        show = tax === selectedTaxonomy || tax.startsWith(`${selectedTaxonomy} > `);
      }

      if (show && !isNaN(uLitraz) && d.litraz && uLitraz < parseFloat(d.litraz)) show = false;
      if (show && !isNaN(uTemp)) {
        if (d.tempMin && uTemp < parseFloat(d.tempMin)) show = false;
        if (d.tempMax && uTemp > parseFloat(d.tempMax)) show = false;
      }
      if (show && !isNaN(uPh)) {
        if (d.phMin && uPh < parseFloat(d.phMin)) show = false;
        if (d.phMax && uPh > parseFloat(d.phMax)) show = false;
      }
      if (show && !isNaN(uGh)) {
        if (d.ghMin && uGh < parseFloat(d.ghMin)) show = false;
        if (d.ghMax && uGh > parseFloat(d.ghMax)) show = false;
      }

      card.style.display = show ? 'flex' : 'none';
      if (show) visible++;
    });

    if (countEl) {
      countEl.textContent = `${labelShown}: ${visible} ${labelOf} ${totalCount} ${labelSpecies}`;
    }
  }

  const filterIds = [
    'filter-search', 'f-plan', 'f-typ', 'f-trudnosc', 'f-swiatlo',
    'f-co2', 'f-litraz', 'f-temp', 'f-ph', 'f-gh', 'f-verified'
  ];

  filterIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', applyFilters);
  });

  window.addEventListener('ea-taxonomy-change', (ev) => {
    const nextPath = ev.detail?.path || '';
    if (nextPath === selectedTaxonomy) return;
    selectedTaxonomy = nextPath;
    applyFilters();
  });

  const resetBtn = document.getElementById('btn-reset-filters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.getElementById('filter-search').value = '';
      ['f-plan', 'f-typ', 'f-trudnosc', 'f-swiatlo', 'f-co2', 'f-litraz', 'f-temp', 'f-ph', 'f-gh'].forEach((id) => {
        document.getElementById(id).value = '';
      });
      document.getElementById('f-verified').checked = false;
      selectedTaxonomy = '';
      document.querySelectorAll('[data-taxonomy-path]').forEach((btn) => {
        btn.classList.remove('bg-emerald-100', 'dark:bg-emerald-950', 'font-semibold');
      });
      applyFilters();
    });
  }

  function getCompareList() {
    try {
      return JSON.parse(localStorage.getItem('ea_compare_plants') || '[]');
    } catch {
      return [];
    }
  }

  function syncCompareButtons() {
    const list = getCompareList();
    document.querySelectorAll('.compare-toggle-btn').forEach((btn) => {
      const slug = btn.dataset.slug;
      const active = list.includes(slug);
      btn.textContent = active ? btn.dataset.addedLabel : btn.dataset.addLabel;
      btn.classList.toggle('bg-amber-100', active);
      btn.classList.toggle('border-amber-500', active);
      btn.classList.toggle('dark:text-slate-900', active);
    });
  }

  document.querySelectorAll('.compare-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slug = btn.dataset.slug;
      let list = getCompareList();
      if (list.includes(slug)) {
        list = list.filter((s) => s !== slug);
      } else {
        if (list.length >= 4) {
          alert('Możesz porównać maksymalnie 4 gatunki jednocześnie.');
          return;
        }
        list.push(slug);
      }
      localStorage.setItem('ea_compare_plants', JSON.stringify(list));
      syncCompareButtons();
      window.dispatchEvent(new Event('ea-compare-updated'));
    });
  });

  syncCompareButtons();
}
