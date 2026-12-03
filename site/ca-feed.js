(() => {
  const endpoint = 'https://nullith-ca-feed.zaunmanx.chatgpt.site/ca';
  const widget = document.createElement('span');
  widget.className = 'nullith-ca';
  const label = document.createElement('strong');
  label.textContent = 'CA';
  const value = document.createElement('span');
  value.textContent = 'TBA';
  widget.append(label, value);
  let active = false;
  let timer;
  function mount() {
    const header = document.querySelector('body > header > div');
    if (header && widget.parentNode !== header) header.append(widget);
  }
  function schedule(delay) {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(refresh, delay);
  }
  async function refresh() {
    if (active || document.hidden) return;
    active = true;
    let delay = 750;
    try {
      const response = await fetch(endpoint, {cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(7000)});
      if (!response.ok) throw Error('unavailable');
      const {ca} = await response.json();
      if (ca !== 'TBA' && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(ca)) throw Error('invalid feed');
      if (value.textContent !== ca) value.textContent = ca;
      widget.title = 'Official contract address';
    } catch {
      widget.title = 'Address feed temporarily unavailable';
      delay = 1800;
    } finally {
      active = false;
      schedule(delay);
    }
  }
  new MutationObserver(mount).observe(document, {childList:true,subtree:true});
  mount();
  document.addEventListener('visibilitychange', () => schedule(0));
  refresh();
})();
