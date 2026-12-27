// Pedido antigo sem e-mail: liga pela conta pendente de mesmo nome (só se houver uma).
import { abrir, entrar, listar, criarConta, gravar } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha', agora = new Date().toISOString();
const mc = await criarConta('maria' + Date.now() + '@teste.com', 'Jiu12345!');
await gravar(`${A}/members/${mc}`, { uid: mc, name: 'Maria Clara Souza', email: 'mariaclara@teste.com', role: 'aluno', active: false, studentId: '', provider: 'password' });
await gravar(`${A}/registrationInvites/antigomaria01`, { name: 'Maria Clara Souza', phone: '48911112222', birth: '2001-02-03', graduationTrack: 'adulto', status: 'pending', source: 'self', inviteToken: 'antigomaria01', createdAt: agora, privacyConsentAt: agora });
for (const u of ['dup1', 'dup2']) await gravar(`${A}/members/${u}`, { uid: u, name: 'Pedro Lima', email: u + '@teste.com', role: 'aluno', active: false, studentId: '', provider: 'password' });
await gravar(`${A}/registrationInvites/antigopedro01`, { name: 'Pedro Lima', phone: '48933334444', birth: '2001-02-03', graduationTrack: 'adulto', status: 'pending', source: 'self', inviteToken: 'antigopedro01', createdAt: agora, privacyConsentAt: agora });
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
for (const nome of ['Maria Clara Souza', 'Pedro Lima']) {
  await P.page.evaluate(async n => { await refreshRemoteRegistrationRequests(); const l = (await DB.getAll('registrationRequests')).filter(x => x.name === n && x.status === 'pending'); await approveRegistrationRequest(l[0].id); await new Promise(r => setTimeout(r, 1500)); closeModal?.(); }, nome);
  await P.page.waitForTimeout(1500);
}
const ms = await listar(`${A}/members`);
const maria = ms.find(d => d.name.endsWith(mc)), pedros = ms.filter(d => /dup[12]$/.test(d.name));
ok('pedido antigo da Maria liga a conta pendente dela', maria?.fields?.active?.booleanValue === true && !!maria.fields.studentId?.stringValue);
ok('com dois Pedros de mesmo nome, não liga nenhum', pedros.every(d => d.fields.active.booleanValue === false && !d.fields.studentId.stringValue));
ok('sem erro de JavaScript', !P.erros.some(e => e.startsWith('ERRO JS')), P.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close();
