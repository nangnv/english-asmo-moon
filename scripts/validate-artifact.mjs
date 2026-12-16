// Checks the Worker entry loads as ESM and exposes both handlers Cloudflare calls.
import assert from 'node:assert/strict';
const worker = (await import('../src/server.js')).default;
assert.equal(typeof worker.fetch, 'function', 'src/server.js must export default.fetch');
assert.equal(typeof worker.scheduled, 'function', 'src/server.js must export default.scheduled');
console.log('Worker exports fetch and scheduled.');
