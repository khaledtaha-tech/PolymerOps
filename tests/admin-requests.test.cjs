const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

let admin = false;
let calls = [];
let updated = true;
const mock = {
  'next/server': { NextResponse: { json: (body, options = {}) => ({ body, status: options.status || 200, headers: options.headers }) } },
  '@/lib/auth': { isAdmin: async () => admin },
  '@/lib/db': { database: () => ({ query: async (sql, values) => {
    calls.push({ sql, values });
    if (sql.startsWith('UPDATE')) return { rowCount: updated ? 1 : 0 };
    if (sql.includes('count(*)')) return { rows: [{ total: '37' }] };
    return { rows: [{ id: '26', name: 'Example' }] };
  } }) },
};
const source = fs.readFileSync('app/api/admin/requests/route.ts', 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const api = {};
vm.runInNewContext(output, { exports: api, require: name => mock[name] || require(name), URL, console });
const getRequest = query => ({ nextUrl: new URL(`https://example.com/api/admin/requests?${query}`) });
const patchRequest = (origin, body) => ({ headers: { get: name => name === 'origin' ? origin : name === 'host' ? 'example.com' : null }, json: async () => body });

(async () => {
  assert.equal((await api.GET(getRequest(''))).status, 401);
  admin = true;
  assert.equal((await api.GET(getRequest('page=-1'))).status, 400);
  assert.equal((await api.GET(getRequest('status=unknown'))).status, 400);
  const result = await api.GET(getRequest('page=2&status=new&type=material&q=Acme%25'));
  assert.equal(result.status, 200);
  assert.equal(result.body.total, 37);
  assert.equal(result.body.pageSize, 25);
  assert.equal(result.headers['Cache-Control'], 'private, no-store');
  const rows = calls.find(call => call.sql.includes('SELECT r.id'));
  assert.equal(rows.values.at(-1), 25);
  assert.equal(rows.values.at(-2), 25);
  assert.equal(rows.values[2], '%Acme\\%%');
  assert(!rows.sql.includes('Acme'));
  assert.equal((await api.PATCH(patchRequest('https://evil.example', { id: 1, status: 'closed' }))).status, 403);
  assert.equal((await api.PATCH(patchRequest('https://example.com', { id: 1, status: 'bad' }))).status, 400);
  updated = false;
  assert.equal((await api.PATCH(patchRequest('https://example.com', { id: 1, status: 'closed' }))).status, 404);
  updated = true;
  assert.equal((await api.PATCH(patchRequest('https://example.com', { id: 1, status: 'closed' }))).status, 200);
  console.log('PASS: request admin authorization, filtering, pagination and status updates (mock database).');
})().catch(error => { console.error(error); process.exitCode = 1; });
