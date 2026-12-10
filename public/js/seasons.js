/* Public season navigation. Archived results never use the live year's settings. */
(function () {
  'use strict';
  var year = new URLSearchParams(location.search).get('year');
  window.SDSeasonUrl = '/api/state' + (year ? '?year=' + encodeURIComponent(year) : '');
  var links = document.querySelectorAll('a[href="/report"],a[href="/api/results.csv"],a[href="/"]');
  if (year) links.forEach(function (link) { link.href += '?year=' + encodeURIComponent(year); });
  var select = document.getElementById('season-year');
  if (!select) return;
  select.addEventListener('change', function () {
    var url = new URL(location.href);
    if (select.value) url.searchParams.set('year', select.value); else url.searchParams.delete('year');
    location.href = url.toString();
  });
  var comparison = document.getElementById('season-comparison');
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  fetch('/api/seasons').then(function (r) { if (!r.ok) throw Error(); return r.json(); }).then(function (data) {
    data.seasons.forEach(function (season) {
      var option = document.createElement('option');
      option.value = season.year; option.textContent = season.year + ' · Saved results';
      select.appendChild(option);
    });
    select.value = year || '';
    return Promise.all(data.seasons.map(function (season) {
      return fetch('/api/state?year=' + season.year).then(function (r) { if (!r.ok) throw Error(); return r.json(); });
    })).then(function (states) {
      return fetch('/api/state').then(function (r) { if (!r.ok) throw Error(); return r.json(); }).then(function (current) {
        if (!states.some(function (saved) { return saved.settings.date.slice(0, 4) === current.settings.date.slice(0, 4); })) states.unshift(current);
        return states;
      });
    });
  }).then(function (states) {
    if (!comparison) return;
    comparison.innerHTML = '<h2>Year-by-year comparison</h2>' +
      '<p>Points, medals and completed events for each house. Points per event help compare different programme sizes.</p>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Year</th><th>House</th><th>Points</th><th>Points / event</th><th>G / S / B</th><th>Complete</th></tr></thead><tbody>' + states.map(function (state) {
        return state.standings.map(function (house) {
          return '<tr><td>' + esc(state.settings.date.slice(0, 4)) + '</td><td>' + esc(house.name) + '</td><td>' + house.points + '</td><td>' + (state.progress.done ? (house.points / state.progress.done).toFixed(2) : '—') + '</td><td>' + house.gold + ' / ' + house.silver + ' / ' + house.bronze + '</td><td>' + state.progress.done + ' / ' + state.progress.total + '</td></tr>';
        }).join('');
      }).join('') + '</tbody></table></div>' +
      (states.length < 2 ? '<p>2026 is saved. Comparisons will grow as more seasons are completed and saved.</p>' : '');
  }).catch(function () { if (comparison) comparison.textContent = 'Could not load saved years. Please reload to try again.'; });
})();