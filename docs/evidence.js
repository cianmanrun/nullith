(() => {
  const script = document.currentScript;
  const root = new URL('./', script.src);
  const runs = new URL('lab/#history', root).href;
  const bar = document.createElement('aside');
  bar.className = 'evidence-strip';
  bar.setAttribute('aria-label', 'Current nullith engineering work');
  const title = document.createElement('strong');
  title.textContent = 'Current build / transfer v0.1';
  const lab = document.createElement('a');
  lab.href = new URL('lab/', root);
  lab.textContent = 'Run the first transfer →';
  const ci = document.createElement('a');
  ci.href = runs;
  ci.textContent = 'Verification history →';
  const status = document.createElement('span');
  status.textContent = 'Local ledger · ML-DSA-44';
  bar.append(title, lab, ci, status);
  function mount() {
    const header = document.querySelector('body > header');
    if (header && !bar.isConnected) header.after(bar);
  }
  mount();
  window.addEventListener('load', mount);
  let recent = [];
  let historyList;
  let note;
  let feedAvailable = false;
  function paintRuns() {
    if (!historyList) return;
    historyList.replaceChildren();
    note.textContent = feedAvailable
      ? 'Repository runs on main. Open a run to inspect its revision, verification steps and result.'
      : 'View the verification history for the latest recorded run.';
    for (const run of recent) {
      const line = document.createElement('li');
      const link = document.createElement('a');
      link.href = new URL('lab/?run='+run.id+'#history', root);
      link.textContent = '#' + run.run_number + ' · ' + run.head_sha.slice(0, 7) + ' · ' + (run.conclusion || run.status);
      line.append(link, ' · ' + new Date(run.created_at).toLocaleString());
      historyList.append(line);
    }
  }
  function attachWorkbench() {
    const archive = [...document.querySelectorAll('main section')].find(s =>
      s.firstElementChild?.textContent.toLowerCase().includes('archived messages'));
    if (!archive || archive.dataset.researchView) return;
    archive.dataset.researchView = 'ready';
    const panel = document.createElement('section');
    panel.className = archive.className;
    const heading = document.createElement('div');
    heading.className = archive.firstElementChild.className;
    heading.textContent = 'BUILD WORKBENCH / CURRENT EXECUTION';
    const body = document.createElement('div');
    body.className = 'current-work';
    const h = document.createElement('h2');
    h.textContent = 'First transfer · v0.1';
    note = document.createElement('p');
    historyList = document.createElement('ul');
    const brief = document.createElement('p');
    brief.textContent = 'The runner signs a transfer, verifies the public key and updates a local ledger. Negative cases change one field at a time; every rejection must preserve the account state.';
    const role = document.createElement('p');
    role.textContent = 'Fable 5 is the intended protocol engineer. I set the scope and review changes. The records here are verifier executions. Model session evidence is published separately when available.';
    const openLab = lab.cloneNode(true);
    body.append(h, brief, openLab, note, historyList, role);
    panel.append(heading, body);
    archive.before(panel);
    paintRuns();
  }
  const isConsole = location.pathname.replace(/\/$/,'') === root.pathname.replace(/\/$/,'');
  const observer = new MutationObserver(() => {
    mount();
    if (isConsole) attachWorkbench();
  });
  observer.observe(document, {subtree:true,childList:true});
  if (isConsole) attachWorkbench();
  async function refresh() {
    try {
      const res = await fetch('https://api.github.com/repos/cianmanrun/nullith/actions/workflows/transfer.yml/runs?branch=main&per_page=5', { cache: 'no-store' });
      if (!res.ok) throw Error('unavailable');
      recent = (await res.json()).workflow_runs;
      feedAvailable = true;
      paintRuns();
      const run = recent[0];
      if (!run) return;
      ci.href = new URL('lab/?run='+run.id+'#history', root);
      ci.textContent = 'CI #'+run.run_number+' · '+(run.conclusion || run.status)+' →';
      ci.title = run.head_sha+' · '+run.updated_at;
    } catch { ci.href = runs; ci.textContent = 'Open verification history →'; }
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
