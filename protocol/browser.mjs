import { createFixture, runCases } from './transfer.mjs';

const output = document.querySelector('#results');
let download;
document.querySelectorAll('#run button').forEach(button => button.disabled = false);
output.textContent = 'Ready. Choose a run to inspect its state transitions.';
document.querySelector('#run').addEventListener('submit', async event => {
  event.preventDefault();
  const buttons = [...document.querySelectorAll('#run button')];
  buttons.forEach(b => b.disabled = true);
  const saved = document.querySelector('#download');
  saved.hidden = true;
  output.textContent = 'Running verification…';
  try {
    await new Promise(resolve => setTimeout(resolve, 30));
    let fixture;
    if (event.submitter?.value === 'fixture') {
      const response = await fetch('./fixture.json');
      if (!response.ok) throw Error('Published fixture unavailable');
      fixture = await response.json();
    } else fixture = createFixture(Number(document.querySelector('#amount').value));
    const cases = runCases(fixture);
    const first = cases[0];
    const recipient = fixture.wire.slice(80,144);
    const sender = fixture.wire.slice(16,80);
    output.textContent = cases.map(c => (c.passed ? 'PASS' : 'FAIL')+'  '+c.name+' → '+c.observed).join('\n') +
      '\n\nSender: '+first.before.balances[sender]+' → '+first.after.balances[sender]+
      '\nRecipient: 0 → '+(first.after.balances[recipient] ?? 0)+'\nSender nonce: 0 → '+first.after.nonce+
      '\n\nSigned message (80 bytes, hex)\n'+fixture.wire.slice(0,160);
    if (download) URL.revokeObjectURL(download);
    download = URL.createObjectURL(new Blob([JSON.stringify(fixture,null,2)], {type:'application/json'}));
    saved.href = download;
    saved.hidden = false;
  } catch (error) { output.textContent = 'Run failed: '+error.message; }
  finally { buttons.forEach(b => b.disabled = false); }
});
