// Cenário de segurança e fluxos do aluno, contra o simulador. Imprime OK/FALHA por item.
import { abrir, criarConta, limparTudo, gravar, entrar, listar, ler, URL } from './lib.mjs';
const res = []; const ok = (n, c, extra = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${extra ? ' — ' + extra : ''}`);
const toastDe = p => p.evaluate(() => document.getElementById('toast')?.textContent || '');
await limparTudo();
const dono = await criarConta('dono@teste.com', 'senha123'), prof = await criarConta('prof@teste.com', 'senha123');
const A = 'academies/tonicao-sul-ilha';
await gravar(A, { name: 'Tonicão Team Sul da Ilha', ownerUid: dono, accessStatus: 'active' });
await gravar(`${A}/members/${dono}`, { uid: dono, name: 'Dono', email: 'dono@teste.com', role: 'admin', active: true, studentId: '', provider: 'password' });
await gravar(`${A}/members/${prof}`, { uid: prof, name: 'Fernando', email: 'prof@teste.com', role: 'professor', active: true, studentId: '', provider: 'password' });
// dados antigos maliciosos (gravados por fora das regras, como se tivessem entrado antes da correção)
await gravar(`${A}/members/malvado1`, { uid: 'malvado1', name: '<img src=x onerror="window.__xss=1">', email: 'm@x.com', picture: 'x" onerror="window.__xss=11', role: 'aluno', active: false, studentId: '', provider: 'google' });
await gravar(`${A}/registrationInvites/malvado0002`, { name: '<img src=x onerror="window.__xss=2">', phone: '1', note: '<img src=x onerror="window.__xss=22">', status: 'pending', source: 'self', inviteToken: 'malvado0002', createdAt: new Date().toISOString(), privacyConsentAt: 'x' });
const SENHA = 'Jiu12345!';
const { b, page, erros } = await abrir();
// 1) autocadastro pela tela
await page.goto(URL); await page.waitForSelector('#cloudEmail');
await page.evaluate(() => studentSelfRegistrationModal()); await page.waitForTimeout(500);
await page.fill('#srName', 'João "Jota" D\'Ávila <b>'); await page.fill('#srPhone', '(48) 99999-1234');
await page.fill('#srEmail', 'joao@teste.com'); await page.fill('#srPass', SENHA); await page.fill('#srPass2', SENHA);
await page.fill('#srBirth', '1995-04-10'); await page.fill('#srNote', 'Faixa "azul" em outra academia');
await page.check('#srPrivacyConsent');
await page.evaluate(() => submitStudentRegistration()); await page.waitForTimeout(4000);
const t1 = await toastDe(page);
const pedidos = (await listar(`${A}/registrationInvites`)).filter(d => d.fields.source?.stringValue === 'self' && !d.name.endsWith('malvado0002'));
ok('autocadastro grava o pedido', pedidos.length === 1, t1);
if (pedidos[0]) ok('aspas e sinais tirados do nome', pedidos[0].fields.name.stringValue === "João Jota D'Ávila b", pedidos[0].fields.name.stringValue);
const membros = (await listar(`${A}/members`)).filter(d => d.fields.email?.stringValue === 'joao@teste.com');
ok('autocadastro cria a conta pendente', membros.length === 1 && membros[0].fields.active.booleanValue === false);
await page.screenshot({ path: 'shots/10-pos-autocadastro.png' });
await b.close();
// 2) professor vê pedidos sem executar código
{ const { b, page, erros } = await abrir();
  await entrar(page, 'prof@teste.com', 'senha123');
  await page.evaluate(async () => { await refreshRemoteRegistrationRequests(); await renderAll(); goPage('students'); }); await page.waitForTimeout(3000);
  await page.screenshot({ path: 'shots/11-prof-alunos.png', fullPage: true });
  const corpo = await page.textContent('body');
  ok('professor vê o pedido do João', /João Jota D.Ávila/.test(corpo));
  ok('nenhum código rodou na tela do professor', !(await page.evaluate(() => window.__xss)), String(await page.evaluate(() => window.__xss)));
  ok('sem erro de JavaScript (professor)', !erros.some(e => e.startsWith('ERRO JS')), erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
  await b.close(); }
// 3) dono abre a tela de usuários
{ const { b, page, erros } = await abrir();
  await entrar(page, 'dono@teste.com', 'senha123');
  await page.waitForTimeout(1500);
  const fn = await page.evaluate(() => Object.keys(window).filter(k => /user|usuar/i.test(k) && typeof window[k] === 'function').slice(0, 40));
  console.log('funções de usuários:', fn.join(', '));
  await page.evaluate(async () => { goPage('more'); await renderMore('users'); }).catch(e => console.log('renderMore', e.message));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'shots/12-dono.png', fullPage: true });
  ok('nenhum código rodou na tela do dono', !(await page.evaluate(() => window.__xss)), String(await page.evaluate(() => window.__xss)));
  ok('sem erro de JavaScript (dono)', !erros.some(e => e.startsWith('ERRO JS')), erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
  await b.close(); }
console.log(res.join('\n'));
