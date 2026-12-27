// src/lib/matcher.js

const RANGE_SPECS = [
  { key: 'temp', min: 'Temp_Min_C', max: 'Temp_Max_C', unit: '°C' },
  { key: 'ph', min: 'pH_Min', max: 'pH_Max', unit: '' },
  { key: 'gh', min: 'GH_Min_dGH', max: 'GH_Max_dGH', unit: 'dGH' },
  { key: 'kh', min: 'KH_Min_dKH', max: 'KH_Max_dKH', unit: 'dKH' },
];

export function computeWaterOverlap(entities) {
  const result = {};
  for (const spec of RANGE_SPECS) {
    const valid = entities.filter(
      (e) => typeof e[spec.min] === 'number' && typeof e[spec.max] === 'number'
    );
    if (valid.length === 0) {
      result[spec.key] = { ok: true, min: null, max: null, unit: spec.unit };
      continue;
    }
    const min = Math.max(...valid.map((e) => e[spec.min]));
    const max = Math.min(...valid.map((e) => e[spec.max]));
    result[spec.key] = { ok: min <= max, min, max, unit: spec.unit };
  }
  return result;
}

export function buildTaxonomyTree(items) {
  const root = { name: 'root', count: 0, children: new Map() };
  for (const item of items) {
    const path = Array.isArray(item.Taksonomia_Lista) ? item.Taksonomia_Lista : [];
    let node = root;
    node.count++;
    for (const segment of path) {
      if (!node.children.has(segment)) {
        node.children.set(segment, { name: segment, count: 0, children: new Map() });
      }
      node = node.children.get(segment);
      node.count++;
    }
  }
  return root;
}

export function evaluateTankSetup(tank, selection) {
  const plants = selection.plants || [];
  const fish = selection.fish || [];
  const invertebrates = selection.invertebrates || [];
  const equipment = selection.equipment || [];
  const chemistry = selection.chemistry || [];
  const fertilizers = selection.fertilizers || [];

  const living = [...plants, ...fish, ...invertebrates];
  const overlap = computeWaterOverlap(living);
  const issues = [];

  // 1. Wymiary i litraż zbiornika (dla organizmów i sprzętu)
  for (const item of [...living, ...equipment]) {
    const title = item.Nazwa_Lacinska || item.Model_Produkt || item.Slug;
    if (typeof item.Min_Litraz_L === 'number' && tank.volumeL < item.Min_Litraz_L) {
      issues.push({ level: 'block', code: 'MIN_VOLUME', item: title, required: item.Min_Litraz_L });
    }
    if (typeof item.Max_Litraz_L === 'number' && tank.volumeL > item.Max_Litraz_L) {
      issues.push({ level: 'warn', code: 'MAX_VOLUME', item: title, limit: item.Max_Litraz_L });
    }
    if (typeof item.Min_Dlugosc_Cm === 'number' && tank.lengthCm < item.Min_Dlugosc_Cm) {
      issues.push({ level: 'block', code: 'MIN_LENGTH', item: title, required: item.Min_Dlugosc_Cm });
    }
  }

  // 2. Zgodność parametrów wody
  for (const [param, range] of Object.entries(overlap)) {
    if (!range.ok) {
      issues.push({ level: 'block', code: 'WATER_CONFLICT', param });
    }
  }

  // 3. Bezpieczeństwo chemii i nawozów względem bezkręgowców i roślin
  const hasShrimp = invertebrates.some((i) =>
    (i.Taksonomia_Lista || []).some((t) => t.toLowerCase().includes('krewetk'))
  );
  const hasSnails = invertebrates.some((i) =>
    (i.Taksonomia_Lista || []).some((t) => t.toLowerCase().includes('ślimak'))
  );

  for (const agent of [...chemistry, ...fertilizers]) {
    const title = agent.Model_Produkt || agent.Nazwa_PL || agent.Slug;
    if (hasShrimp && (agent.Zawiera_Cu === true || agent.Bezpieczne_Krewetki === false)) {
      issues.push({ level: 'block', code: 'UNSAFE_SHRIMP', item: title });
    }
    if (hasSnails && (agent.Zawiera_Cu === true || agent.Bezpieczne_Slimaki === false)) {
      issues.push({ level: 'block', code: 'UNSAFE_SNAILS', item: title });
    }
    if (plants.length > 0 && agent.Bezpieczne_Rosliny === false) {
      issues.push({ level: 'warn', code: 'UNSAFE_PLANTS', item: title });
    }
  }

  // 4. Zależności techniczne (np. wymagania CO2 roślin vs dostarczone tagi sprzętu)
  const providedTags = new Set(equipment.flatMap((eq) => eq.Dostarcza_Tagi || []));
  const needsCo2 = plants.some((p) => String(p.CO2_Wymagania || '').trim() === 'Wymagane');
  if (needsCo2 && !providedTags.has('co2_gas')) {
    issues.push({ level: 'warn', code: 'MISSING_CO2_SYSTEM' });
  }

  // 5. Szacowane obciążenie biologiczne i zalecany przepływ filtracji (4x–6x/h)
  const totalBioload = [...fish, ...invertebrates].reduce(
    (sum, entry) => sum + (Number(entry.Bioload_Pkt) || 0) * (Number(entry.count) || 1),
    0
  );
  const recommendedFlowMinLh = Math.round(tank.volumeL * 4);
  const recommendedFlowMaxLh = Math.round(tank.volumeL * (totalBioload > tank.volumeL * 0.4 ? 7 : 6));

  return {
    overlap,
    totalBioload: Number(totalBioload.toFixed(1)),
    recommendedFlowLh: { min: recommendedFlowMinLh, max: recommendedFlowMaxLh },
    issues,
  };
}
