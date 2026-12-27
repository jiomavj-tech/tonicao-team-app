// Liberar conta: a ficha sugerida é a certa (e-mail, nome completo) e nada é sugerido quando há dúvida.
import { abrir, entrar, gravar } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const fichas = [['f1', 'Carlos Eduardo Souza', 'carlos@x.com'], ['f2', 'Carlos Alberto Lima', ''], ['f3', 'Marina Costa', ''], ['f4', 'Renato Dias', '']];
for (const [id, name, email] of fichas) { const st = { id, name, email, phone: '4890000' + id, belt: 'Branca', stripes: 0, graduationTrack: 'adulto', active: true, payment: 'liberado' }; await gravar(`${A}/students/${id}`, { ...st, _srv: new Date(), _by: 'seed' }); await gravar(`${A}/studentsPublic/${id}`, { id, json: JSON.stringify(st), _srv: new Date(), _by: 'seed' }); }
const contas = [['c1', 'Cadu', 'carlos@x.com'], ['c2', 'Marina Costa', 'marina@gmail.com'], ['c3', 'Carlos', 'outro@gmail.com'], ['c4', 'Renato', 'r@gmail.com']];
for (const [uid, name, email] of contas) await gravar(`${A}/members/${uid}`, { uid, name, email, role: 'aluno', active: false, studentId: '', provider: 'google' });
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
await P.page.evaluate(async () => { await TonicaoCloud.syncNow?.(); }); await P.page.waitForTimeout(3000);
const sugere = async uid => { await P.page.evaluate(async u => { closeModal?.(); await linkStudentAccountV034(u); }, uid); await P.page.waitForTimeout(500); return P.page.evaluate(() => document.getElementById('lnkStudent')?.value || ''); };
ok('mesmo e-mail sugere a ficha certa (Cadu → Carlos Eduardo)', await sugere('c1') === 'f1');
ok('nome completo igual sugere a ficha (Marina Costa)', await sugere('c2') === 'f3');
ok('primeiro nome com duas fichas não sugere nenhuma (Carlos)', await sugere('c3') === '');
ok('primeiro nome com uma ficha só sugere (Renato → Renato Dias)', await sugere('c4') === 'f4');
ok('sem erro de JavaScript', !P.erros.some(e => e.startsWith('ERRO JS')), P.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close();
