from __future__ import annotations

import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SITE = ROOT / 'site'
BASE = 'https://q-chain.dev'
ROUTES = ('/', '/chain', '/prompts', '/docs')
session = requests.Session()
session.headers.update({'User-Agent': 'Mozilla/5.0 (compatible; local-front-end-backup/1.0)'})
assets: set[str] = set()
report = {'source': BASE, 'routes': {}, 'assets': {}}


def get(url: str) -> requests.Response:
    error = None
    for attempt in range(3):
        try:
            response = session.get(url, timeout=25)
            response.raise_for_status()
            return response
        except Exception as exc:
            error = exc
            time.sleep(0.7 * (attempt + 1))
    raise RuntimeError(f'Could not fetch {url}: {error}')


def add_asset(value: str | None) -> None:
    if not value:
        return
    if value.startswith('https://q-chain.dev/'):
        value = value[len(BASE):]
    if not value.startswith('/') or value.startswith('//'):
        return
    path = urlparse(value).path
    if path.startswith('/_next/') or path == '/icon.png' or path == '/favicon.ico':
        assets.add(value)


for route in ROUTES:
    response = get(BASE + route)
    html = response.text
    destination = SITE / route.lstrip('/') / 'index.html' if route != '/' else SITE / 'index.html'
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(html, encoding='utf-8')
    soup = BeautifulSoup(html, 'html.parser')
    for tag in soup.find_all(True):
        for attribute in ('src', 'href', 'poster'):
            add_asset(tag.get(attribute))
        for item in tag.get('srcset', '').split(','):
            add_asset(item.strip().split(' ')[0])
    for match in re.finditer(r'/_next/static/[A-Za-z0-9._/-]+', html):
        add_asset(match.group())
    report['routes'][route] = {
        'bytes': len(response.content),
        'title': soup.title.get_text(' ', strip=True) if soup.title else '',
        'html_sha256': __import__('hashlib').sha256(response.content).hexdigest(),
    }

downloaded: set[str] = set()
for font in (
    '016f413c39673ab5-s.3hdclex1x_th1.woff2',
    'ca77c3e9113c98bb-s.1thpl3j71vtxe.woff2',
    'a5da4e77f41cfd88-s.3cgbduyc7xye4.woff2',
):
    add_asset('/_next/static/media/' + font)
while assets - downloaded:
    value = sorted(assets - downloaded)[0]
    downloaded.add(value)
    parsed = urlparse(value)
    response = get(urljoin(BASE, value))
    destination = SITE / parsed.path.lstrip('/')
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(response.content)
    report['assets'][parsed.path] = len(response.content)
    if destination.suffix in ('.css', '.js'):
        source = response.text
        for match in re.finditer(r'/_next/static/[A-Za-z0-9._/-]+', source):
            add_asset(match.group())
        if destination.suffix == '.css':
            for match in re.finditer(r'url\(([^)]+)\)', source):
                add_asset(match.group(1).strip('"\''))

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    page = browser.new_page()
    api_responses = []
    page.on('response', lambda response: api_responses.append(response) if '/rest/v1/quantumchain_builds' in response.url else None)
    page.goto(BASE + '/', wait_until='domcontentloaded', timeout=30000)
    page.wait_for_timeout(3500)
    assert api_responses, 'The public build record was not fetched'
    payload = api_responses[-1].body()
    snapshot = SITE / 'snapshot' / 'quantumchain_builds.json'
    snapshot.parent.mkdir(parents=True, exist_ok=True)
    snapshot.write_bytes(payload)
    records = json.loads(payload)
    report['snapshot'] = {'records': len(records), 'bytes': len(payload)}
    browser.close()

bridge = r'''(() => {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.includes('supabase.co/rest/v1/quantumchain_builds')) {
      return originalFetch('/snapshot/quantumchain_builds.json', {cache: 'no-store'})
        .then(response => response.text())
        .then(body => new Response(body, {status: 200, headers: {'content-type': 'application/json'}}));
    }
    return originalFetch(input, init);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !['/', '/chain', '/prompts', '/docs'].includes(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(url.pathname + url.search + url.hash);
  }, true);
})();
'''
(SITE / 'local-bridge.js').write_text(bridge, encoding='utf-8')
for route in ROUTES:
    destination = SITE / route.lstrip('/') / 'index.html' if route != '/' else SITE / 'index.html'
    html = destination.read_text(encoding='utf-8')
    html = html.replace('<head>', '<head><script src="/local-bridge.js"></script>', 1)
    destination.write_text(html, encoding='utf-8')

(ROOT / 'mirror-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps({'pages': len(ROUTES), 'assets': len(report['assets']), 'snapshot': report['snapshot'], 'site': str(SITE)}, ensure_ascii=True))
