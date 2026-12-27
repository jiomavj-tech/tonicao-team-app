// Excluir aluno de vez: some a ficha, a foto, as presenças e a ficha pública, aqui e no servidor.
import { abrir, entrar, ler } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const foto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
const id = 'apagar-' + Date.now();
await P.page.evaluate(async ({ id, foto }) => {
  await DB.put('students', { id, name: 'Zeca Apagável', nickname: 'Zeca', belt: 'Branca', stripes: 0, graduationTrack: 'adulto', classesInBelt: 1, targetClasses: 120, points: 10, active: true, payment: 'liberado' });
  await DB.put('studentPhotos', { id, photo: foto, updatedAt: new Date().toISOString() });
  await DB.put('attendance', { id: 'att-' + id, studentId: id, sessionId: 'x', date: todayISO(), status: 'approved' });
  await TonicaoCloud.syncNow?.();
}, { id, foto }); await P.page.waitForTimeout(4000);
const vivo = async p => { const d = await ler(`${A}/${p}`); return !!d?.fields && !d.fields._deleted?.booleanValue; };
ok('antes: ficha, foto e presença no servidor', (await vivo(`students/${id}`)) && (await vivo(`studentPhotos/${id}`)) && (await vivo(`attendance/att-${id}`)));
await P.page.evaluate(async id => { await zonaPerigoAlunoV058(id); await confirmarExclusaoV058(id); }, id); await P.page.waitForTimeout(400);
await P.page.fill('#exConfirma', 'Zeca'); await P.page.dispatchEvent('#exConfirma', 'input'); await P.page.click('#exBtn');
await P.page.waitForTimeout(800); await P.page.evaluate(async () => { await TonicaoCloud.syncNow?.(); }); await P.page.waitForTimeout(4500);
ok('ficha apagada no servidor', !(await vivo(`students/${id}`)));
ok('ficha pública apagada', !(await vivo(`studentsPublic/${id}`)));
ok('foto apagada no servidor', !(await vivo(`studentPhotos/${id}`)));
ok('presença apagada no servidor', !(await vivo(`attendance/att-${id}`)));
ok('sem erro de JavaScript', !P.erros.some(e => e.startsWith('ERRO JS')), P.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close();
