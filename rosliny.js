var plantsData = [];

function parseCSV(text) {
  var cleanText = text.replace(/^\uFEFF/, '');
  var rows = [];
  var row = [];
  var cur = '';
  var inQuotes = false;

  for (var i = 0; i < cleanText.length; i++) {
    var ch = cleanText.charAt(i);
    var next = cleanText.charAt(i + 1);

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ';') {
        row.push(cur.trim());
        cur = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cur.trim());
        if (row.some(function(c) { return c !== ''; })) rows.push(row);
        row = [];
        cur = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cur.trim());
        if (row.some(function(c) { return c !== ''; })) rows.push(row);
        row = [];
        cur = '';
      } else {
        cur += ch;
      }
    }
  }

  if (cur.length > 0 || row.length > 0) {
    row.push(cur.trim());
    if (row.some(function(c) { return c !== ''; })) rows.push(row);
  }

  if (rows.length < 2) return [];
  var headers = rows.shift();
  return rows.map(function(r) {
    var obj = {};
    headers.forEach(function(h, idx) {
      obj[h] = (r.at(idx) || '').trim();
    });
    return obj;
  });
}

function populateSelect(selectId, fieldName, splitSlash) {
  var select = document.getElementById(selectId);
  var map = {};
  plantsData.forEach(function(p) {
    var raw = p[fieldName];
    if (!raw) return;
    if (splitSlash) {
      raw.split('/').forEach(function(part) {
        var clean = part.trim();
        if (clean) map[clean] = true;
      });
    } else {
      map[raw.trim()] = true;
    }
  });
  Object.keys(map).sort(function(a, b) { return a.localeCompare(b, 'pl'); }).forEach(function(val) {
    var opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val;
    select.appendChild(opt);
  });
}

function init() {
  var loadingEl = document.getElementById('loading');
  fetch('rosliny.csv?v=' + Date.now())
    .then(function(response) {
      if (!response.ok) throw new Error('Błąd HTTP ' + response.status);
      return response.text();
    })
    .then(function(csvText) {
      plantsData = parseCSV(csvText);
      if (!plantsData.length) throw new Error('Brak poprawnych danych w rosliny.csv');
      plantsData.sort(function(a, b) { return (a.Nazwa || '').localeCompare(b.Nazwa || '', 'pl'); });

      populateSelect('f-plan', 'Plan_akwarium', true);
      populateSelect('f-typ', 'Typ_wzrostu', true);
      populateSelect('f-strefa', 'Mikrosiedlisko_strefa', true);
      populateSelect('f-region', 'Region_geograficzny', true);
      populateSelect('f-trudnosc', 'Trudnosc_hodowli', true);
      populateSelect('f-swiatlo', 'Oswietlenie_poziom', true);
      populateSelect('f-co2', 'CO2_wymagania', false);
      populateSelect('f-tempo', 'Tempo_wzrostu', true);

      loadingEl.style.display = 'none';
      applyFilters();

      var params = new URLSearchParams(window.location.search);
      var target = params.get('gatunek');
      if (target) {
        var found = plantsData.find(function(p) {
          return (p.Nazwa || '').toLowerCase().indexOf(target.toLowerCase()) !== -1;
        });
        if (found) showDetail(found);
      }
    })
    .catch(function(err) {
      loadingEl.className = 'error-msg';
      loadingEl.innerText = 'Błąd ładowania bazy roślin: ' + err.message;
      document.getElementById('results-count').innerText = 'Błąd danych';
    });
}

function matchToken(fieldValue, selectedToken) {
  if (!selectedToken) return true;
  if (!fieldValue) return false;
  return fieldValue.toLowerCase().indexOf(selectedToken.toLowerCase()) !== -1;
}

function applyFilters() {
  var q = document.getElementById('search').value.trim().toLowerCase();
  var fPlan = document.getElementById('f-plan').value;
  var fTyp = document.getElementById('f-typ').value;
  var fStrefa = document.getElementById('f-strefa').value;
  var fRegion = document.getElementById('f-region').value;
  var fTrudnosc = document.getElementById('f-trudnosc').value;
  var fSwiatlo = document.getElementById('f-swiatlo').value;
  var fCo2 = document.getElementById('f-co2').value;
  var fTempo = document.getElementById('f-tempo').value;

  var uLitraz = parseFloat(document.getElementById('f-litraz').value);
  var uTemp = parseFloat(document.getElementById('f-temp').value);
  var uPh = parseFloat(document.getElementById('f-ph').value);
  var uGh = parseFloat(document.getElementById('f-gh').value);

  var filtered = plantsData.filter(function(p) {
    if (q) {
      var inLat = (p.Nazwa || '').toLowerCase().indexOf(q) !== -1;
      var inPl = (p.Nazwa_polska_potoczna || '').toLowerCase().indexOf(q) !== -1;
      if (!inLat && !inPl) return false;
    }
    if (!matchToken(p.Plan_akwarium, fPlan)) return false;
    if (!matchToken(p.Typ_wzrostu, fTyp)) return false;
    if (!matchToken(p.Mikrosiedlisko_strefa, fStrefa)) return false;
    if (!matchToken(p.Region_geograficzny, fRegion)) return false;
    if (!matchToken(p.Trudnosc_hodowli, fTrudnosc)) return false;
    if (!matchToken(p.Oswietlenie_poziom, fSwiatlo)) return false;
    if (fCo2 && p.CO2_wymagania !== fCo2) return false;
    if (!matchToken(p.Tempo_wzrostu, fTempo)) return false;

    if (!isNaN(uLitraz) && p.Min_litraz_L && uLitraz < parseFloat(p.Min_litraz_L)) return false;
    if (!isNaN(uTemp)) {
      if (p.Temp_min_C && uTemp < parseFloat(p.Temp_min_C)) return false;
      if (p.Temp_max_C && uTemp > parseFloat(p.Temp_max_C)) return false;
    }
    if (!isNaN(uPh)) {
      if (p.pH_min && uPh < parseFloat(p.pH_min)) return false;
      if (p.pH_max && uPh > parseFloat(p.pH_max)) return false;
    }
    if (!isNaN(uGh)) {
      if (p.GH_min_dGH && uGh < parseFloat(p.GH_min_dGH)) return false;
      if (p.GH_max_dGH && uGh > parseFloat(p.GH_max_dGH)) return false;
    }
    return true;
  });

  document.getElementById('results-count').innerText = 'Wyświetlono: ' + filtered.length + ' z ' + plantsData.length + ' gatunków';
  renderList(filtered);
}

function resetFilters() {
  document.getElementById('search').value = '';
  ['f-plan', 'f-typ', 'f-strefa', 'f-region', 'f-trudnosc', 'f-swiatlo', 'f-co2', 'f-tempo'].forEach(function(id) {
    document.getElementById(id).value = '';
  });
  ['f-litraz', 'f-temp', 'f-ph', 'f-gh'].forEach(function(id) {
    document.getElementById(id).value = '';
  });
  applyFilters();
}

function renderList(items) {
  var ul = document.getElementById('plant-list');
  ul.innerHTML = '';
  if (items.length === 0) {
    ul.innerHTML = '<li class="plant-item">Brak roślin spełniających wybrane kryteria filtrowania.</li>';
    return;
  }
  items.forEach(function(p) {
    var li = document.createElement('li');
    li.className = 'plant-item';
    
    var wrap = document.createElement('div');
    wrap.className = 'plant-title-wrap';
    
    var link = document.createElement('a');
    link.href = '?gatunek=' + encodeURIComponent(p.Nazwa);
    link.textContent = p.Nazwa;
    link.onclick = function(e) { e.preventDefault(); showDetailByName(p.Nazwa); };
    wrap.appendChild(link);

    if (p.Nazwa_polska_potoczna) {
      var sub = document.createElement('span');
      sub.className = 'plant-pl';
      sub.textContent = p.Nazwa_polska_potoczna;
      wrap.appendChild(sub);
    }

    var tags = document.createElement('div');
    tags.className = 'plant-tags';
    if (p.Plan_akwarium) {
      var t1 = document.createElement('span');
      t1.className = 'tag tag-plan';
      t1.textContent = p.Plan_akwarium;
      tags.appendChild(t1);
    }
    if (p.Typ_wzrostu) {
      var t2 = document.createElement('span');
      t2.className = 'tag';
      t2.textContent = p.Typ_wzrostu;
      tags.appendChild(t2);
    }
    if (p.Trudnosc_hodowli) {
      var t3 = document.createElement('span');
      t3.className = 'tag';
      t3.textContent = 'Trudność: ' + p.Trudnosc_hodowli;
      tags.appendChild(t3);
    }

    li.appendChild(wrap);
    li.appendChild(tags);
    ul.appendChild(li);
  });
}

function showDetailByName(name) {
  var plant = plantsData.find(function(p) { return p.Nazwa === name; });
  if (plant) {
    history.pushState(null, '', '?gatunek=' + encodeURIComponent(plant.Nazwa));
    showDetail(plant);
  }
}

function formatRange(minVal, maxVal, unit) {
  if (minVal && maxVal) return minVal + ' – ' + maxVal + (unit ? ' ' + unit : '');
  if (minVal) return 'od ' + minVal + (unit ? ' ' + unit : '');
  if (maxVal) return 'do ' + maxVal + (unit ? ' ' + unit : '');
  return '';
}

function buildTable(targetId, rows) {
  var tbl = document.getElementById(targetId);
  tbl.innerHTML = '';
  rows.forEach(function(pair) {
    var tr = document.createElement('tr');
    var th = document.createElement('th');
    th.textContent = pair.at(0);
    var td = document.createElement('td');
    if (pair.at(1)) td.textContent = pair.at(1);
    else td.innerHTML = '<span class="badge-empty">Brak danych</span>';
    tr.appendChild(th);
    tr.appendChild(td);
    tbl.appendChild(tr);
  });
}

function showDetail(p) {
  document.getElementById('list-view').style.display = 'none';
  document.getElementById('detail-view').style.display = 'block';
  document.getElementById('nav-current').innerText = ' / ' + p.Nazwa;
  document.getElementById('d-name').innerText = p.Nazwa;
  document.getElementById('d-pl-name').innerText = p.Nazwa_polska_potoczna || '';
  
  // Przycisk wyszukiwania zdjęć online
  // document.getElementById('d-google-img').href = 'https://google.com' + encodeURIComponent(p.Nazwa + ' aquarium plant');
  // Przycisk wyszukiwania zdjęć online
  // var googleUrl = new URL('https://google.com');
  // var googleUrl = new URL('https://google.com' + '/search');
  // googleUrl.searchParams.set('tbm', 'isch');
  // googleUrl.searchParams.set('q', p.Nazwa + ' aquarium plant');
  // document.getElementById('d-google-img').href = googleUrl.toString();
  // var baseUrl = 'https://' + '://google.com' + '/search';
  // var query = encodeURIComponent(p.Nazwa + ' aquarium plant');
  // document.getElementById('d-google-img').href = baseUrl + '?udm=2&q=' + query;
  // Przycisk wyszukiwania zdjęć online
  var googleUrl = new URL('https://www.google.com/search');

  googleUrl.searchParams.set('udm', '2');
  googleUrl.searchParams.set('q', p.Nazwa + ' aquarium plant');

  document.getElementById('d-google-img').href = googleUrl.toString();

  // Automatyczne ładowanie zdjęcia img/[LP].jpg (ukrywa ramkę jeśli brak pliku)
  var photoBox = document.getElementById('d-photo-box');
  var photoImg = document.getElementById('d-photo');
  if (p.LP) {
    photoBox.style.display = 'block';
    photoImg.alt = p.Nazwa;
    photoImg.onerror = function() { photoBox.style.display = 'none'; };
    photoImg.src = 'img/' + p.LP + '.jpg?v=' + Date.now();
  } else {
    photoBox.style.display = 'none';
  }

  buildTable('d-specs-class', [
    ['Typ wzrostu', p.Typ_wzrostu],
    ['Plan w akwarium', p.Plan_akwarium],
    ['Mikrosiedlisko / strefa', p.Mikrosiedlisko_strefa],
    ['Region geograficzny', p.Region_geograficzny],
    ['Pochodzenie szczegółowe', p.Pochodzenie_szczegolowe],
    ['Trudność hodowli', p.Trudnosc_hodowli],
['Minimalny litraż zbiornika', p.Min_litraz_L ? p.Min_litraz_L + ' L' : ''],
['Docelowa wysokość', formatRange(p.Wysokosc_min_cm, p.Wysokosc_max_cm, 'cm')],
['Tempo wzrostu', p.Tempo_wzrostu]
]);
buildTable('d-specs-env', [
['Poziom oświetlenia', p.Oswietlenie_poziom],
['Oświetlenie (szczegóły)', p.Oswietlenie_opis],
['Wymagania CO2', p.CO2_wymagania],
['Temperatura wody', formatRange(p.Temp_min_C, p.Temp_max_C, '°C')],
['Odczyn wody (pH)', formatRange(p.pH_min, p.pH_max, '')],
['Twardość ogólna (GH)', formatRange(p.GH_min_dGH, p.GH_max_dGH, 'dGH')],
['Twardość (opis)', p.Twardosc_opis],
['Nawożenie', p.Nawozy],
['Długość dnia świetlnego', p.Dlugosc_dnia_h],
['Podmiany wody', p.Podmiany_wody]
]);
toggleTextSection('sec-opis', 'd-opis', p.Opis);
toggleTextSection('sec-sadzenie', 'd-sadzenie', p.Sadzenie);
toggleTextSection('sec-przycinanie', 'd-przycinanie', p.Przycinanie);
window.scrollTo(0, 0);
}
function toggleTextSection(secId, textId, content) {
var sec = document.getElementById(secId);
if (content) {
sec.style.display = 'block';
document.getElementById(textId).innerText = content;
} else {
sec.style.display = 'none';
}
}
function showList() {
history.pushState(null, '', 'rosliny.html');
document.getElementById('detail-view').style.display = 'none';
document.getElementById('list-view').style.display = 'block';
document.getElementById('nav-current').innerText = '';
}
window.addEventListener('popstate', function() {
var params = new URLSearchParams(window.location.search);
var target = params.get('gatunek');
if (target) {
var found = plantsData.find(function(p) {
return (p.Nazwa || '').toLowerCase().indexOf(target.toLowerCase()) !== -1;
});
if (found) showDetail(found);
} else {
showList();
}
});
init();
