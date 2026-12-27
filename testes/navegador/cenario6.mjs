// Convite do professor: cria link, aluno completa pelo link, professor aprova, aluno entra.
import { abrir, entrar, listar, URL } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const P = await abrir();
await P.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:5500' });
await entrar(P.page, 'prof@teste.com', 'senha123');
const antes = (await listar(`${A}/registrationInvites`)).length;
await P.page.evaluate(async () => { newStudentModal(); });
await P.page.waitForTimeout(500);
await P.page.fill('#nsName', 'Carla Mendes'); await P.page.fill('#nsPhone', '(48) 98888-7777');
await P.page.evaluate(async () => { window.open = u => { window.__aberto = u; }; navigator.share = undefined; await saveQuickStudentInvite(); });
await P.page.waitForTimeout(2500);
const convites = (await listar(`${A}/registrationInvites`)).filter(d => d.fields.name?.stringValue === 'Carla Mendes').sort((a, b) => (b.createTime || '').localeCompare(a.createTime || '')).slice(0, 1);
ok('convite gravado no servidor', convites.length === 1, 'antes=' + antes);
const msg = await P.page.evaluate(() => window.__aberto || '');
const link = (decodeURIComponent(msg.split('text=')[1] || '').match(/https?:\/\/\S+/g) || [])[0] || ''; console.log('MSG', decodeURIComponent(msg.split('text=')[1]||'').slice(0,400));
ok('link do convite montado, com a barra antes do ?', /\/tonicao-team-app\/\?academy=/.test(link), link.slice(0, 120));
const tok = convites[0]?.name.split('/').pop();
// aluno abre o link no celular dele
const S = await abrir();
const urlConvite = URL + '?academy=tonicao-sul-ilha&complete=' + tok;
await S.page.goto(urlConvite); await S.page.waitForTimeout(3500);
await S.page.screenshot({ path: 'shots/60-convite.png', fullPage: true });
const campos = await S.page.$$eval('input,select,textarea', e => e.map(x => x.id).filter(Boolean));
ok('formulário do convite abre', campos.includes('icEmail'), campos.join(','));
if (campos.includes('icEmail')) {
  await S.page.fill('#icEmail', 'carla@teste.com'); await S.page.fill('#icPass', 'Jiu12345!'); await S.page.fill('#icPass2', 'Jiu12345!');
  for (const [id, v] of [['icBirth', '1998-08-08'], ['icEmergencyName', 'Rui'], ['icEmergencyPhone', '4833332222']]) if (campos.includes(id)) await S.page.fill('#' + id, v);
  if (campos.includes('icPrivacyConsent')) await S.page.check('#icPrivacyConsent');
  const f = await S.page.evaluate(() => Object.keys(window).filter(k => /complet|Invite/i.test(k) && typeof window[k] === 'function'));
  console.log('funções:', f.join(','));
  await S.page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(x => /Enviar|Concluir|Finalizar/i.test(x.textContent)); b && b.click(); });
  await S.page.waitForTimeout(4500);
  const t = await S.page.evaluate(() => document.getElementById('toast')?.textContent || '');
  const c2 = (await listar(`${A}/registrationInvites`)).find(d => d.name.endsWith(tok));
  ok('aluno completou o convite', c2?.fields?.status?.stringValue === 'awaiting_approval', t + ' status=' + c2?.fields?.status?.stringValue);
  await S.page.screenshot({ path: 'shots/61-convite-enviado.png', fullPage: true });
  await P.page.evaluate(async () => { await refreshRemoteRegistrationRequests(); const l = (await DB.getAll('registrationRequests')).filter(x => x.name === 'Carla Mendes' && x.status === 'awaiting_approval'); if (l[0]) await approveRegistrationRequest(l[0].id); });
  await P.page.waitForTimeout(3000);
  const tp = await P.page.evaluate(() => document.getElementById('toast')?.textContent || '');
  const m = (await listar(`${A}/members`)).find(d => d.fields.email?.stringValue === 'carla@teste.com');
  ok('aprovar libera a conta da Carla', m?.fields?.active?.booleanValue === true && !!m.fields.studentId?.stringValue, tp);
}
ok('sem erro de JavaScript', ![...P.erros, ...S.erros].some(e => e.startsWith('ERRO JS')), [...P.erros, ...S.erros].filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close(); await S.b.close();
