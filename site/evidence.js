(() => {
  const script = document.currentScript;
  const root = new URL('./', script.src);
  const runs = 'https://github.com/Mathumo007/QCHAIN/actions/workflows/transfer.yml';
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
  ci.textContent = 'Verification history ↗';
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
      ? 'Repository runs on main. Open a run to inspect its commands, revision and observed output.'
      : 'View the verification history on GitHub for the latest recorded run.';
    for (const run of recent) {
      const line = document.createElement('li');
      const link = document.createElement('a');
      link.href = run.html_url;
      link.textContent = '#' + run.run_number + ' · ' + run.head_sha.slice(0, 7) + ' · ' + (run.conclusion || run.status);
      line.append(link, ' · ' + new Date(run.created_at).toLocaleString());
      historyList.append(line);
    }
  }
  function attachWorkbench() {
    const archive = [...document.querySelectorAll('main section')].find(s =>
      s.firstElementChild?.textContent.toLowerCase().includes('build workbench'));
    if (!archive || !archive.querySelector('button') || archive.dataset.researchView) return;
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
    const archiveToggle = document.createElement('button');
    const back = document.createElement('button');
    archiveToggle.textContent = 'Inspect historical workbench (8 records)';
    back.textContent = 'Return to current verification';
    archiveToggle.onclick = () => { panel.hidden = true; archive.hidden = false; back.hidden = false; back.focus(); };
    back.onclick = () => { panel.hidden = false; archive.hidden = true; back.hidden = true; archiveToggle.focus(); };
    body.append(h, brief, openLab, note, historyList, role, archiveToggle);
    panel.append(heading, body);
    archive.before(panel, back);
    archive.hidden = true;
    back.hidden = true;
    paintRuns();
  }
  const observer = new MutationObserver(attachWorkbench);
  if (location.pathname.replace(/\/$/,'') === root.pathname.replace(/\/$/,'')) {
    observer.observe(document.querySelector('main') || document.body, {subtree:true,childList:true});
    attachWorkbench();
  }
  async function refresh() {
    try {
      const res = await fetch('https://api.github.com/repos/Mathumo007/QCHAIN/actions/workflows/transfer.yml/runs?branch=main&per_page=5', { cache: 'no-store' });
      if (!res.ok) throw Error('unavailable');
      recent = (await res.json()).workflow_runs;
      feedAvailable = true;
      paintRuns();
      const run = recent[0];
      if (!run) return;
      ci.href = run.html_url;
      ci.textContent = 'CI #'+run.run_number+' · '+(run.conclusion || run.status)+' ↗';
      ci.title = run.head_sha+' · '+run.updated_at;
    } catch { ci.href = runs; ci.textContent = 'Open verification history ↗'; }
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
