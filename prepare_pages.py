"""Prepare the original local mirror for GitHub Pages project hosting."""
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parent
target = root / 'docs'
base = '/nullith'
shutil.copytree(root / 'site', target, dirs_exist_ok=True)
for file in target.rglob('*'):
    if file.suffix not in {'.html', '.css', '.js'}:
        continue
    text = file.read_text(encoding='utf-8')
    text = text.replace('/_next/', base + '/_next/')
    for asset in ('local-bridge.js', 'icon.png', 'apple-icon.png', 'snapshot/quantumchain_builds.json'):
        text = re.sub(r'(?<![\w./])/' + re.escape(asset), base + '/' + asset, text)
    # Rewrite only navigation attributes, including serialized React props.
    text = re.sub(r'(href(?:=|\\?":)\\?")/(chain|prompts|docs)?(?=\\?")',
                  lambda m: m[1] + base + '/' + ((m[2] + '/') if m[2] else ''), text)
    if file.suffix == '.js':
        for slug in ('/', '/chain', '/prompts', '/docs'):
            text = text.replace('href:"' + slug + '"', 'href:"' + base + slug.rstrip('/') + '/"')
    if file.name == 'local-bridge.js':
        text = text.replace("['/', '/chain', '/prompts', '/docs']", repr([base + s for s in ('/', '/chain/', '/prompts/', '/docs/')]))
        text = text.replace(".includes(url.pathname)", ".includes(url.pathname.replace(/\/$/, '') + '/')")
        text = text.replace("return originalFetch(input, init);", """const target = new URL(url || location.href, location.href);
    if (target.origin === location.origin && (target.searchParams.has('_rsc') || new Headers(init?.headers).get('rsc') === '1')) return Promise.resolve(new Response(null, {status:204}));
    return originalFetch(input, init);""")
    file.write_text(text, encoding='utf-8')
if not (target / 'apple-icon.png').exists():
    shutil.copyfile(target / 'icon.png', target / 'apple-icon.png')
(target / '.nojekyll').touch()
