// Aluno entra, vê a home e grava foto (vai para studentPhotos no banco).
import { abrir, criarConta, gravar, entrar, ler } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const al = await criarConta('aluno@teste.com', 'senha123').catch(() => null);
if (al) {
  await gravar(`${A}/members/${al}`, { uid: al, name: 'Aluno Teste', email: 'aluno@teste.com', role: 'aluno', active: true, studentId: 'stu1', provider: 'password' });
  const st = { id: 'stu1', name: 'Aluno Teste', phone: '48999990001', belt: 'Azul', stripes: 2, graduationTrack: 'adulto', active: true, payment: 'liberado', birth: '1990-01-01' };
  await gravar(`${A}/students/stu1`, { ...st, _srv: new Date(), _by: 'seed' });
  await gravar(`${A}/studentsPublic/stu1`, { id: 'stu1', json: JSON.stringify(st), _srv: new Date(), _by: 'seed' });
}
const { b, page, erros } = await abrir();
await entrar(page, 'aluno@teste.com', 'senha123');
await page.screenshot({ path: 'shots/20-aluno-home.png', fullPage: true });
const corpo = (await page.textContent('body')).replace(/\s+/g, ' ');
ok('aluno entrou', /Aluno Teste|Olá|Meu/.test(corpo), corpo.slice(0, 200));
const foto = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 300, 300); x.fillStyle = '#fff'; x.fillText('teste', 100, 150); return c.toDataURL('image/jpeg', .84); });
await page.evaluate(async f => { await gravarFotoV065('stu1', f); await TonicaoCloud.syncNow?.(); }, foto);
await page.waitForTimeout(6000);
const doc = await ler(`${A}/studentPhotos/stu1`);
ok('foto do aluno chegou ao banco', !!doc?.fields?.photo?.stringValue?.startsWith('data:image/jpeg'), doc ? '' : 'sem documento');
ok('sem erro de JavaScript (aluno)', !erros.some(e => e.startsWith('ERRO JS')), erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); console.log(erros.slice(0, 5).join('\n'));
await b.close();
