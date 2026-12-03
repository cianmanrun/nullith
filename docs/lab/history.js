(async () => {
  const api = 'https://api.github.com/repos/cianmanrun/nullith/actions';
  const summary = document.querySelector('#run-summary');
  const list = document.querySelector('#run-list');
  const detail = document.querySelector('#run-detail');
  async function get(path) {
    const res = await fetch(api + path);
    if (!res.ok) throw Error('Verification history is temporarily unavailable.');
    return res.json();
  }
  try {
    const {workflow_runs} = await get('/workflows/transfer.yml/runs?branch=main&per_page=10');
    summary.textContent = workflow_runs.length ? 'Select a run for its verification steps.' : 'No runs recorded.';
    for (const run of workflow_runs) {
      const a = document.createElement('a');
      a.href = '?run=' + run.id + '#history';
      a.textContent = '#' + run.run_number + ' · ' + run.head_sha.slice(0,7) + ' · ' + (run.conclusion || run.status);
      const li = document.createElement('li');
      li.append(a); list.append(li);
    }
    const id = new URLSearchParams(location.search).get('run');
    if (!id || !/^\d+$/.test(id)) return;
    const {jobs} = await get('/runs/' + id + '/jobs');
    detail.hidden = false;
    detail.textContent = jobs.map(job => [job.name, ...(job.steps || []).map(step => step.name + ' · ' + (step.conclusion || step.status))].join('\n')).join('\n\n') || 'No steps available yet.';
  } catch (error) { summary.textContent = 'Verification history is temporarily unavailable. The local transfer verifier is still available above.'; }
})();
