# nullith

Independent protocol engineering research into post-quantum transfers and settlement on Solana.
[Run the transfer lab](https://cianmanrun.github.io/nullith/lab/) or [inspect verification runs](https://github.com/cianmanrun/nullith/actions/workflows/transfer.yml).

## Reproduce the first signed transfer

Use Node.js 24.14.1, then run:

    npm ci
    npm test

The suite reads the published fixture and generates two fresh keypairs. It checks accepted transfers, changed recipient and amount, truncation, replay and balance conservation. Node/OpenSSL independently verifies the signatures. To inspect a downloaded browser fixture, run `node protocol/check.mjs path/to/fixture.json`.

The 80-byte message contains the ASCII domain NULLITH1 (8), SHA3-256 sender key commitment (32), recipient (32), unsigned amount (4) and nonce (4). Integers are big-endian. An inline ML-DSA-44 signature adds 2,420 bytes. The 1,312-byte public key is supplied separately. All balances live in a fresh in-memory test ledger.

## Published site

`site/` is the editable frontend. Run `npm run build` after changing the browser lab, then `python prepare_pages.py` to generate the GitHub Pages copy in `docs/`. Start `node server.mjs` for local viewing. The current verification strip reads GitHub Actions and links directly to its log. The original eight q-chain reference records remain under `site/snapshot/`; historical costs and progress refer only to those records.

Fable 5 is the intended protocol engineer; the developer sets permissions and reviews critical decisions. The first transfer and CI execute without a model account. No production network, bridge, settlement contract or protocol role for $nullith is enabled.
