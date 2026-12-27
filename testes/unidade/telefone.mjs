// Número para o link do WhatsApp (wa.me): código do país, DDD 55 e zero na frente. Uso: node testes/unidade/telefone.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/modules/app.js'), 'utf8');
const i = src.indexOf('function phoneForWhatsApp('), fim = src.indexOf('\n}', i) + 2;
const phoneForWhatsApp = new Function(src.slice(i, fim) + '; return phoneForWhatsApp')();
let falhas = 0;
for (const [entrada, esperado] of [
  ['(48) 99999-0000', '5548999990000'], ['48 9999-0000', '554899990000'], ['+55 (48) 99999-0000', '5548999990000'],
  ['(55) 99999-1234', '5555999991234'], ['55 3222-1234', '555532221234'], ['048 99999-0000', '5548999990000'],
  ['5548999990000', '5548999990000'], ['', '']]) {
  const obtido = phoneForWhatsApp(entrada), ok = obtido === esperado; if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} telefone "${entrada}" — ${obtido}${ok ? '' : ' (esperado ' + esperado + ')'}`);
}
process.exit(falhas ? 1 : 0);
