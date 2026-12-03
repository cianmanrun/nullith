(() => {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.includes('supabase.co/rest/v1/quantumchain_builds')) {
      return originalFetch('/nullith/snapshot/quantumchain_builds.json', {cache: 'no-store'})
        .then(response => response.json())
        .then(records => JSON.stringify(records.map(record => {
          const displayText = value => typeof value === 'string'
            ? value.replace(/q-chain/gi, 'this L2').replace(/shorproof/gi, 'signature')
            : value;
          return {...record, reasoning: displayText(record.reasoning), artifact: displayText(record.artifact)};
        })))
        .then(body => new Response(body, {status: 200, headers: {'content-type': 'application/json'}}));
    }
    const target = new URL(url || location.href, location.href);
    if (target.origin === location.origin && (target.searchParams.has('_rsc') || new Headers(init?.headers).get('rsc') === '1')) return Promise.resolve(new Response(null, {status:204}));
    return originalFetch(input, init);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !['/nullith/', '/nullith/chain/', '/nullith/prompts/', '/nullith/docs/'].includes(url.pathname.replace(/\/$/, '') + '/')) return;
    if (url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(url.pathname + url.search + url.hash);
  }, true);
})();
