# q-chain local frontend

This folder is a local copy of the public frontend at https://q-chain.dev/.

## Open locally

Double-click `start-local.cmd`, or run `node server.mjs` here. Open
http://127.0.0.1:4341/ in a browser.

The public routes are `/`, `/chain`, `/prompts`, and `/docs`. The `site` folder
contains their HTML, the required scripts, styles, fonts, icon, and a snapshot
of the public build records. All four routes and navigation were checked in a
browser with external network requests blocked.

The build records are a snapshot from the time of packaging. This is a frontend
copy; it does not include q-chain's private backend or make the original site's
external services run locally. External links still point to their original
destinations. To refresh the copy from the public site later, run `python
mirror.py` (requires Python `requests`, `beautifulsoup4`, and `playwright`, plus
Chrome).
