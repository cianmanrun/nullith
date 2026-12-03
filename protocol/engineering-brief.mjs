// Manual, read-only engineering session. Model output is a review artifact.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { ANTHROPIC_API_KEY: key, FABLE_MODEL_ID: model } = process.env;
if (!key || !model) throw Error('Configure the provider key and an account-accessible Fable 5 model ID before dispatch.');
let execution;
try { execution = execFileSync(process.execPath, ['protocol/check.mjs'], {encoding:'utf8'}); }
catch (error) { execution = String(error.stdout) + String(error.stderr); }
const task = {
  revision: execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim(),
  implementation: readFileSync('protocol/transfer.mjs','utf8'),
  tests: readFileSync('protocol/check.mjs','utf8'),
  observed: execution,
  nextQuestion: 'Review the transfer fixture and account transition; propose one small patch and its regression check.'
};
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method:'POST', headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},
  body:JSON.stringify({model,max_tokens:3000,system:'Act as a protocol engineer. Distinguish observed execution from your proposals. Return one proposed diff and acceptance criteria for developer review. No tools or deployment permissions.',messages:[{role:'user',content:JSON.stringify(task)}]}),
  signal:AbortSignal.timeout(120000)
});
if (!response.ok) throw Error('Provider rejected request, HTTP '+response.status);
const message = await response.json();
writeFileSync('engineering-review.json', JSON.stringify({revision:task.revision,observed:execution,requestedModel:model,reportedModel:message.model,proposal:message.content},null,2));