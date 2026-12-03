import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { sha3_256 } from '@noble/hashes/sha3.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

const domain = new TextEncoder().encode('NULLITH1');
const bodySize = 80;
const signatureSize = 2420;

export function createFixture(amount = 7) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 100) throw Error('amount must be an integer from 1 to 100');
  const { publicKey, secretKey } = ml_dsa44.keygen();
  const message = new Uint8Array(bodySize);
  message.set(domain);
  message.set(sha3_256(publicKey), 8);
  message.set(crypto.getRandomValues(new Uint8Array(32)), 40);
  const view = new DataView(message.buffer);
  view.setUint32(72, amount);
  view.setUint32(76, 0);
  try {
    const signature = ml_dsa44.sign(message, secretKey);
    return { format: 'nullith-transfer-v1', publicKey: bytesToHex(publicKey), wire: bytesToHex(new Uint8Array([...message, ...signature])) };
  } finally { secretKey.fill(0); }
}

export function runCases(fixture) {
  if (fixture.format !== 'nullith-transfer-v1' || fixture.publicKey?.length !== 2624 || fixture.wire?.length !== 5000) throw Error('unexpected fixture format');
  const key = hexToBytes(fixture.publicKey);
  const wire = hexToBytes(fixture.wire);
  const sender = bytesToHex(sha3_256(key));
  function genesis() { return { balances: { [sender]: 100 }, nonce: 0 }; }
  function apply(input, state) {
    if (input.length !== bodySize + signatureSize) return 'INVALID_LENGTH';
    const body = input.subarray(0, bodySize);
    if (!domain.every((byte, i) => body[i] === byte)) return 'INVALID_DOMAIN';
    if (bytesToHex(body.subarray(8, 40)) !== sender) return 'INVALID_SENDER';
    if (!ml_dsa44.verify(input.subarray(bodySize), body, key)) return 'INVALID_SIGNATURE';
    const recipient = bytesToHex(body.subarray(40, 72));
    const v = new DataView(body.buffer, body.byteOffset, body.byteLength);
    const amount = v.getUint32(72);
    if (v.getUint32(76) !== state.nonce) return 'NONCE_MISMATCH';
    if (!amount || amount > state.balances[sender]) return 'INVALID_AMOUNT';
    state.balances[sender] -= amount;
    state.balances[recipient] = (state.balances[recipient] ?? 0) + amount;
    state.nonce++;
    return 'APPLIED';
  }
  function changed(index) { const data = wire.slice(); data[index] ^= 1; return data; }
  const ledger = genesis();
  function check(name, data, state, expected) {
    const before = structuredClone(state);
    const observed = apply(data, state);
    return { name, expected, observed, passed: observed === expected &&
      (observed === 'APPLIED' || JSON.stringify(before) === JSON.stringify(state)), before, after: structuredClone(state) };
  }
  return [
    check('Signed transfer', wire, ledger, 'APPLIED'),
    check('Changed recipient · offset 40', changed(40), genesis(), 'INVALID_SIGNATURE'),
    check('Changed amount · offset 75', changed(75), genesis(), 'INVALID_SIGNATURE'),
    check('Truncated envelope · final byte removed', wire.subarray(0, -1), genesis(), 'INVALID_LENGTH'),
    check('Replay against updated ledger', wire, ledger, 'NONCE_MISMATCH')
  ];
}