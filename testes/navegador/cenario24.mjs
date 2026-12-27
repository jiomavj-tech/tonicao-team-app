// Textos do professor aparecem como texto: um título com código não roda nada (nem no Professor nem no aluno).
import { abrir, entrar } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const COD = '<img src=x onerror="window.__xss=1">Copa';
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
await P.page.evaluate(async cod => {
  await DB.put('events', { id: 'ev-xss', title: cod, date: todayISO(), presetId: 'custom', scoring: {} });
  await DB.put('pointsLedger', { id: 'pts-xss', studentId: 'stu1', date: todayISO(), type: 'manual', points: 0, note: cod });
  await TonicaoCloud.syncNow?.();
}, COD); await P.page.waitForTimeout(3500);
await P.page.evaluate(async () => { goPage('more'); await renderMore('events'); }); await P.page.waitForTimeout(800);
const tProf = await P.page.textContent('#more');
ok('Professor: título aparece como texto e não roda', tProf.includes('onerror') && !(await P.page.evaluate(() => window.__xss)));
await P.page.evaluate(async () => { await DB.put('students', { id: 'csv-formula', name: '=HYPERLINK("http://x")', belt: 'Branca', stripes: 0, graduationTrack: 'adulto', active: true, points: 0, classesInBelt: 0, targetClasses: 120 }); goPage('more'); await renderMore('reports'); });
await P.page.waitForTimeout(600); await P.page.evaluate(async () => { await buildReport(); }); await P.page.waitForTimeout(800);
const [dl] = await Promise.all([P.page.waitForEvent('download', { timeout: 8000 }).catch(() => null), P.page.evaluate(() => exportReportCSV())]);
const csv = dl ? (await import('node:fs')).readFileSync(await dl.path(), 'utf8') : '';
ok('planilha: nome que começa com = sai como texto, não como fórmula', csv.includes(`"'=HYPERLINK`) && !/(^|;)"=HYPERLINK/m.test(csv), csv ? '' : 'sem download');
await P.page.evaluate(async () => { await DB.removeOne('students', 'csv-formula'); });
await P.b.close();
const S = await abrir();
await entrar(S.page, 'aluno@teste.com', 'senha123'); await S.page.waitForTimeout(2500);
await S.page.evaluate(async () => { goPage('more'); await renderMore('events'); }); await S.page.waitForTimeout(800);
ok('aluno: nada roda na tela de eventos', !(await S.page.evaluate(() => window.__xss)));
ok('sem erro de JavaScript', !S.erros.some(e => e.startsWith('ERRO JS')), S.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await S.b.close();
