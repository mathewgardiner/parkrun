// Run in the browser on a parkrun all-results page (https://www.parkrun.com.au/parkrunner/<number>/all/).
// Returns the exact text for data/last-<A number>.txt: the date of each event's most recent run,
// or an error string if the page isn't an all-results page. Only needed once per runner (or to repair):
// after that, build.ps1 keeps data/last-visits.json current from the '# Recent:' lines in the runner files.
(() => {
  const h2 = document.querySelector('h2')?.innerText.trim() || '';
  const id = (h2.match(/\((A\d+)\)/) || [])[1];
  if (!id) return 'ERROR: not a profile page (' + document.title + ')';
  const heads = (t) => [...t.querySelectorAll('thead th')].map((th) => th.innerText.trim());
  const tables = [...document.querySelectorAll('table')].filter((t) => heads(t).includes('Run Date') && heads(t).includes('Event'));
  const all = tables.sort((a, b) => b.querySelectorAll('tbody tr').length - a.querySelectorAll('tbody tr').length)[0];
  if (!all) return 'ERROR: All Results table not found for ' + id;
  const iEv = heads(all).indexOf('Event'), iDate = heads(all).indexOf('Run Date');
  const last = {};
  let n = 0;
  for (const tr of all.querySelectorAll('tbody tr')) {
    const c = [...tr.querySelectorAll('td')].map((td) => td.innerText.trim());
    const dm = (c[iDate] || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
    const ev = (c[iEv] || '').replace(' parkrun', '');
    if (!dm || !ev) continue;
    n++;
    const d = `${dm[3]}-${dm[2]}-${dm[1]}`;
    if (!last[ev] || d > last[ev]) last[ev] = d;
  }
  if (!n) return 'ERROR: no results read for ' + id;
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const first = h2.split(/\s+/)[0];  // first name only: no surnames in the public repo
  return [
    `# ${first} (${id}) — last run at each event, fetched ${today} from ${location.href} (All Results, ${n} runs)`,
    '# Event|LastRun',
    ...Object.keys(last).sort((a, b) => (last[b] > last[a] ? 1 : last[b] < last[a] ? -1 : a.localeCompare(b))).map((ev) => `${ev}|${last[ev]}`)
  ].join('\n') + '\n';
})()
