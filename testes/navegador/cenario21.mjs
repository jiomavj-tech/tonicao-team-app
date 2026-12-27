// Backup: mesclar um backup antigo não desfaz pontos lançados depois, e ainda traz o que faltava.
import { abrir, entrar, ler } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
const r = await P.page.evaluate(async () => {
  const backup = await TonicaoSync.exportDatabasePackage('full');
  const antes = (await DB.getOne('students', 'stu1')).points || 0;
  await new Promise(r => setTimeout(r, 20));
  const s = await DB.getOne('students', 'stu1'); s.points = antes + 50; await DB.put('students', s);
  backup.data.events = [...(backup.data.events || []), { id: 'ev-do-backup', title: 'Evento só no backup', date: '2026-01-10', updatedAt: '2026-01-10T10:00:00.000Z' }];
  const file = new File([JSON.stringify(backup)], 'backup.json', { type: 'application/json' });
  const out = await TonicaoSync.importDatabasePackage(file, 'merge');
  return { antes, depois: (await DB.getOne('students', 'stu1')).points, ev: !!(await DB.getOne('events', 'ev-do-backup')), mantidos: out.mantidos };
});
ok('pontos lançados depois do backup continuam', r.depois === r.antes + 50, JSON.stringify(r));
ok('o que só estava no backup foi trazido', r.ev);
ok('a tela informa o que foi mantido', r.mantidos > 0, 'mantidos=' + r.mantidos);
await P.page.evaluate(async () => { await TonicaoCloud.syncNow?.(); }); await P.page.waitForTimeout(4000);
const pub = await ler(`${A}/studentsPublic/stu1`); const j = pub?.fields?.json?.stringValue ? JSON.parse(pub.fields.json.stringValue) : {};
ok('servidor ficou com os pontos novos', j.points === r.antes + 50, 'servidor=' + j.points);
ok('sem erro de JavaScript', !P.erros.some(e => e.startsWith('ERRO JS')), P.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close();
