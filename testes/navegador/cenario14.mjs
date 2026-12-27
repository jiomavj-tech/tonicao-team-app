// "O que mudou": aparece uma vez para o professor e some no Entendi; aluno não vê.
import { abrir, entrar } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const P = await abrir();
await entrar(P.page, 'prof@teste.com', 'senha123');
await P.page.evaluate(async () => { await DB.put('students', { id: 'kid-cinza-teste', name: 'Kid Cinza Conferir', belt: 'Cinza', stripes: 0, graduationTrack: 'kids', phone: '', active: true, points: 0, classesInBelt: 0, targetClasses: 90 }); goPage('home'); await renderAll(); }); await P.page.waitForTimeout(1200);
ok('professor vê "O que mudou"', await P.page.locator('[data-novidades-v080]').count() === 1);
const cartao = await P.page.textContent('[data-novidades-v080]').catch(() => '');
ok('cartão lista a ficha kids sem telefone na Cinza para conferir', /Kid Cinza Conferir/.test(cartao));
ok('cartão traz as novidades novas e as antigas ainda não vistas', /Excluir de vez/.test(cartao) && /Mesclar dados/.test(cartao) && /libera o acesso do aluno/.test(cartao));
await P.page.screenshot({ path: 'shots/140-novidades.png' });
await P.page.evaluate(() => fecharNovidadesV080()); await P.page.evaluate(async () => { await renderAll(); }); await P.page.waitForTimeout(800);
ok('some depois do Ok, entendi', await P.page.locator('[data-novidades-v080]').count() === 0);
await P.page.evaluate(async () => { await DB.removeOne('students', 'kid-cinza-teste'); });
const S = await abrir();
await entrar(S.page, 'aluno@teste.com', 'senha123');
ok('aluno não vê o cartão', await S.page.locator('[data-novidades-v080]').count() === 0);
ok('sem erro de JavaScript', ![...P.erros, ...S.erros].some(e => e.startsWith('ERRO JS')), [...P.erros, ...S.erros].filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await P.b.close(); await S.b.close();
