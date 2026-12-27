// Cadastro rápido sem telefone: aluno kids nasce na faixa Branca (antes ia para Cinza) e vai para o servidor.
import { abrir, entrar, listar } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const A = 'academies/tonicao-sul-ilha';
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
const nome = 'Kid Sem Telefone ' + Date.now();
await P.page.evaluate(() => newStudentModal()); await P.page.waitForTimeout(400);
await P.page.fill('#nsName', nome); await P.page.selectOption('#nsTrack', 'kids');
await P.page.click('#nsSaveBtn'); await P.page.waitForTimeout(1200);
const s = await P.page.evaluate(async n => (await DB.getAll('students')).find(x => x.name === n), nome);
ok('ficha kids criada na faixa Branca', s && s.belt === 'Branca' && s.graduationTrack === 'kids', s ? `${s.belt}/${s.graduationTrack}` : 'não criada');
ok('ficha já nasce com a meta de treinos da faixa', s?.targetClasses === 80, 'meta=' + s?.targetClasses);
await P.page.evaluate(async () => { await TonicaoCloud.syncNow?.(); }); await P.page.waitForTimeout(4000);
const pub = (await listar(`${A}/studentsPublic`)).map(d => d.fields.json?.stringValue ? JSON.parse(d.fields.json.stringValue) : {}).find(x => x.name === nome);
ok('ficha subiu para o servidor', pub?.belt === 'Branca', pub ? pub.belt : 'não achada');
ok('sem erro de JavaScript', !P.erros.some(e => e.startsWith('ERRO JS')), P.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close();
