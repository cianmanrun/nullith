(() => {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.includes('supabase.co/rest/v1/quantumchain_builds')) {
      return originalFetch('/QCHAIN/snapshot/quantumchain_builds.json', {cache: 'no-store'})
        .then(response => response.text())
        .then(body => new Response(body, {status: 200, headers: {'content-type': 'application/json'}}));
    }
    return originalFetch(input, init);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !['/QCHAIN/', '/QCHAIN/chain/', '/QCHAIN/prompts/', '/QCHAIN/docs/'].includes(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(url.pathname + url.search + url.hash);
  }, true);
})();
