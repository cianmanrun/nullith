import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createPublicKey, verify } from 'node:crypto';
import { createFixture, runCases } from './transfer.mjs';

const path = new URL('../site/lab/fixture.json', import.meta.url);
if (process.argv.includes('--create-fixture')) writeFileSync(path, JSON.stringify(createFixture(), null, 2) + '\n');
for (const fixture of [JSON.parse(readFileSync(process.argv[2] && process.argv[2] !== '--create-fixture' ? process.argv[2] : path)), createFixture(1), createFixture(100)]) {
  const wire = Buffer.from(fixture.wire, 'hex');
  // SubjectPublicKeyInfo with id-ml-dsa-44 (2.16.840.1.101.3.4.3.17).
  const der = Buffer.concat([Buffer.from('30820532300b06096086480165030403110382052100', 'hex'), Buffer.from(fixture.publicKey, 'hex')]);
  const key = createPublicKey({ key: der, type: 'spki', format: 'der' });
  assert.equal(verify(null, wire.subarray(0, 80), key, wire.subarray(80)), true);
  for (const result of runCases(fixture)) {
    console.log(result.name, result.observed);
    assert.ok(result.passed);
    if (result.observed === 'APPLIED') {
      const amount = wire.readUInt32BE(72);
      assert.equal(result.after.balances[wire.subarray(8,40).toString('hex')], 100 - amount);
      assert.equal(result.after.balances[wire.subarray(40,72).toString('hex')], amount);
      assert.equal(result.after.nonce, 1);
    }
  }
}
console.log('Published fixture and two fresh keypairs passed; OpenSSL independently verified each signature.');