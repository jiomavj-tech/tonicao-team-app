// Sem internet: depois de aberto uma vez, o app abre de novo offline e mostra os dados do aluno.
import { abrir, entrar, URL } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const S = await abrir({ sw: true });
await entrar(S.page, 'aluno@teste.com', 'senha123');
await S.page.evaluate(async () => { await navigator.serviceWorker?.ready; }); await S.page.waitForTimeout(4000);
const cacheOk = await S.page.evaluate(async () => { const ks = await caches.keys(); const k = ks.find(x => x.startsWith('tonicao-')); if (!k) return 'sem cache'; const c = await caches.open(k); return (await c.keys()).length + ' arquivos em ' + k; });
ok('cache do app criado', /arquivos/.test(cacheOk), cacheOk);
await S.ctx.setOffline(true);
await S.page.reload({ waitUntil: 'domcontentloaded' }).catch(e => null);
await S.page.waitForTimeout(5000);
const corpo = (await S.page.textContent('body').catch(() => '')).replace(/\s+/g, ' ');
ok('app abre sem internet', /Tonicão/.test(corpo) && !/ERR_INTERNET|não está disponível|No internet/i.test(corpo), corpo.slice(0, 160));
ok('ficha do aluno aparece offline', /Aluno Teste/.test(corpo) && /grau/.test(corpo));
await S.page.screenshot({ path: 'shots/130-offline.png' });
const errosJs = S.erros.filter(e => e.startsWith('ERRO JS'));
ok('sem erro de JavaScript offline', !errosJs.length, errosJs.join(' | '));
console.log(res.join('\n')); await S.b.close();
