// Datas de aniversário (29/02) e vencimento (dia 29 a 31) com relógio simulado. Uso: node testes/unidade/datas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/modules/app.js'), 'utf8');
const pega = n => src.split('\n').find(l => l.startsWith('function ' + n + '(students)'));
const RealDate = Date;
function com(iso, fn) { globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(iso + 'T12:00:00'); } }; try { return fn(); } finally { globalThis.Date = RealDate; } }
const f = new Function(pega('birthdaysToday') + ';' + pega('paymentsToday') + '; return {birthdaysToday, paymentsToday}')();
const alunos = [{ birth: '2000-02-29', name: 'Bissexto' }, { birth: '1990-02-28', name: 'Normal28' }, { birth: '1995-12-27', name: 'Hoje' }];
const pag = [{ dueDay: 31, payment: 'pendente', name: 'D31' }, { dueDay: 30, payment: 'pendente', name: 'D30' }, { dueDay: 10, payment: 'pendente', name: 'D10' }, { dueDay: 31, payment: 'liberado', name: 'pago' }];
let falhas = 0;
const confere = (nome, obtido, esperado) => { const okk = obtido === esperado; if (!okk) falhas++; console.log(`${okk ? 'OK   ' : 'FALHA'} ${nome} — ${obtido || '(nenhum)'}`); };
const nomes = l => l.map(x => x.name).join(',');
confere('aniv 2027-02-28', com('2027-02-28', () => nomes(f.birthdaysToday(alunos))), 'Bissexto,Normal28');
confere('aniv 2028-02-28', com('2028-02-28', () => nomes(f.birthdaysToday(alunos))), 'Normal28');
confere('aniv 2028-02-29', com('2028-02-29', () => nomes(f.birthdaysToday(alunos))), 'Bissexto');
confere('aniv 2026-12-27', com('2026-12-27', () => nomes(f.birthdaysToday(alunos))), 'Hoje');
confere('venc 2027-04-30', com('2027-04-30', () => nomes(f.paymentsToday(pag))), 'D31,D30');
confere('venc 2027-02-28', com('2027-02-28', () => nomes(f.paymentsToday(pag))), 'D31,D30');
confere('venc 2027-03-30', com('2027-03-30', () => nomes(f.paymentsToday(pag))), 'D30');
confere('venc 2027-03-31', com('2027-03-31', () => nomes(f.paymentsToday(pag))), 'D31');
confere('venc 2027-03-10', com('2027-03-10', () => nomes(f.paymentsToday(pag))), 'D10');

process.exit(falhas ? 1 : 0);
