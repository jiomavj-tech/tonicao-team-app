// Internet fraca: com o servidor demorando 15 s, o app já aberto antes abre em poucos segundos pela cópia guardada.
import http from 'node:http';
let atraso = 0, novaVersao = false;
const proxy = http.createServer((req, res) => {
  const ir = () => { const h = { ...req.headers }; delete h['accept-encoding']; const p = http.request({ host: '127.0.0.1', port: 5500, path: req.url, method: req.method, headers: h }, r => {
      if (novaVersao && /index\.html$|\/$/.test(req.url.split('?')[0]) && r.statusCode === 200) { let b = ''; r.setEncoding('utf8'); r.on('data', d => b += d); r.on('end', () => { const hd = { ...r.headers }; delete hd['content-length']; delete hd.etag; delete hd['last-modified']; res.writeHead(200, hd); res.end(b.replace(/v0\.\d+(\.\d+)?(?=[<`])/g, 'v9.99')); }); return; }
      res.writeHead(r.statusCode, r.headers); r.pipe(res); }); p.on('error', () => { try { res.writeHead(502); res.end(); } catch (e) {} }); req.pipe(p); };
  const codigo = /\.(html|js|css|json)$|\/$/.test(req.url.split('?')[0]);
  if (atraso && codigo) setTimeout(ir, atraso); else ir();
});
await new Promise(r => proxy.listen(0, '127.0.0.1', r));
process.env.APP_URL = `http://127.0.0.1:${proxy.address().port}/tonicao-team-app/`;
const { abrir, entrar } = await import('./lib.mjs');
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const S = await abrir({ sw: true });
await entrar(S.page, 'aluno@teste.com', 'senha123');
await S.page.evaluate(async () => { await navigator.serviceWorker?.ready; }); await S.page.waitForTimeout(4000);
const ctl = await S.page.evaluate(() => !!navigator.serviceWorker?.controller);
if (!ctl) { await S.page.reload(); await S.page.waitForTimeout(3000); }
atraso = 15000;
const t0 = Date.now();
await S.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
await S.page.waitForFunction(() => /Aluno Teste/.test(document.body.innerText), null, { timeout: 25000 }).catch(() => null);
const seg = (Date.now() - t0) / 1000;
const corpo = (await S.page.textContent('body').catch(() => '')).replace(/\s+/g, ' ');
ok('app abre pela cópia guardada com internet lenta', /Aluno Teste/.test(corpo) && seg < 9, `${seg.toFixed(1)} s`);
atraso = 0;
await S.page.waitForTimeout(16000);
const t1 = Date.now(); await S.page.reload({ waitUntil: 'domcontentloaded' });
await S.page.waitForFunction(() => /Aluno Teste/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => null);
ok('com internet normal abre rápido', (Date.now() - t1) / 1000 < 6, ((Date.now() - t1) / 1000).toFixed(1) + ' s');
novaVersao = true;
await S.page.reload({ waitUntil: 'domcontentloaded' }); await S.page.waitForTimeout(3000);
const rot = await S.page.textContent('#topSubtitle').catch(() => '');
ok('versão nova publicada chega na próxima abertura', /v9\.99/.test(rot), rot);
ok('sem erro de JavaScript', !S.erros.some(e => e.startsWith('ERRO JS')), S.erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await S.b.close(); proxy.close(); process.exit(0);
