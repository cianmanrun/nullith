# nullith

An independent research notebook on post-quantum transfers and settlement on Solana.
The four static pages cover the research console, protocol design, prompt library and handbook.
The historical q-chain snapshot is retained in its original form and labelled in the interface.

Edit the HTML and CSS in `site/`, then run `python prepare_pages.py` to update `docs/` for GitHub Pages.
Run `node server.mjs` to preview at http://127.0.0.1:4341/.
The console and expandable build records use the archived frontend scripts. The build feed reads the bundled historical snapshot. The Pages preparation script adapts paths to /QCHAIN/.
