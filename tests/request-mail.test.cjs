const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const sent = [];
const transport = { sendMail: async message => { sent.push(message); if (message.to === 'client@example.com') throw new Error('delivery failed'); } };
const source = fs.readFileSync('lib/mail.ts', 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
const api = {};
vm.runInNewContext(output, { exports: api, require: name => name === 'nodemailer' ? { createTransport: () => transport } : require(name), process: { env: { SMTP_HOST: 'smtp.example', SMTP_USER: 'user', SMTP_PASSWORD: 'secret', SMTP_FROM: 'sender@example.com', ADMIN_NOTIFY_EMAIL: 'admin@example.com' } }, console: { error: () => {} } });
(async () => {
  await api.sendRequestEmails({ id: 42, email: 'client@example.com', name: 'Customer', type: 'material', locale: 'en' });
  assert.equal(sent.length, 2);
  assert(sent.some(message => message.to === 'admin@example.com' && message.subject.includes('42')));
  assert(sent.every(message => !message.attachments));
  console.log('PASS: admin notification is attempted even if customer acknowledgement fails (mock transport).');
})().catch(error => { console.error(error); process.exitCode = 1; });
