// Verificações locais sem instalação de dependências. Falhas preservam código de saída não zero.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
let failures = 0;
const scripts = fs.readdirSync(path.join(root, 'js')).filter(file => file.endsWith('.js'));
for (const script of scripts) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, 'js', script)], { encoding: 'utf8' });
  if (result.status !== 0) { failures++; process.stderr.write(result.stderr || result.error?.message || `Falha de sintaxe: ${script}\n`); }
}
const tests = fs.readdirSync(__dirname).filter(file => file.endsWith('.test.cjs')).sort();
for (const test of tests) {
  const result = spawnSync(process.execPath, [path.join(__dirname, test)], { encoding: 'utf8' });
  process.stdout.write(result.stdout || '');
  if (result.status !== 0) { failures++; process.stderr.write(result.stderr || result.error?.message || `Falha: ${test}\n`); }
}
console.log(`${scripts.length} scripts verificados; ${tests.length} suítes executadas; ${failures} falhas.`);
if (failures) process.exitCode = 1;
