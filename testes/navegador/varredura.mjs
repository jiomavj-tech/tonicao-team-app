// Varre as telas do app por papel e aponta: erro de JavaScript, rolagem lateral, botões sem nome, texto cortado.
import { abrir, entrar, fecharAvisos } from './lib.mjs';
import fs from 'node:fs';
const papel = process.argv[2] || 'prof', email = { prof: 'prof@teste.com', dono: 'dono@teste.com', aluno: 'aluno@teste.com' }[papel];
const largura = Number(process.argv[3] || 360);
const MODOS = 'menu family cloud notifications academy events users timer techniques sequences rules reports ranking history graduationref backup audit access privacy systemaccess'.split(' ');
const { b, page, erros } = await abrir({ viewport: { width: largura, height: 780 } });
await entrar(page, email, 'senha123');
const rel = [];
async function checar(nome) {
  await page.waitForTimeout(900); await fecharAvisos(page);
  const r = await page.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e); const rc = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && rc.width > 0 && rc.height > 0; };
    const out = { lateral: document.documentElement.scrollWidth - innerWidth, semNome: [], largos: [] };
    for (const e of document.querySelectorAll('button, a[href], [onclick], input, select, textarea')) {
      if (!vis(e)) continue;
      const nome = (e.getAttribute('aria-label') || e.title || e.textContent || e.placeholder || e.value || (e.labels && e.labels[0]?.textContent) || '').trim();
      if (!nome && !['hidden', 'checkbox', 'radio'].includes(e.type)) out.semNome.push(e.outerHTML.slice(0, 90));
      const rc = e.getBoundingClientRect(); if (rc.right > innerWidth + 2) out.largos.push((e.textContent || e.id || e.tagName).trim().slice(0, 40) + ' @' + Math.round(rc.right));
    }
    for (const e of document.querySelectorAll('.card, .list-item, table, pre, img')) { if (!vis(e)) continue; const rc = e.getBoundingClientRect(); if (rc.right > innerWidth + 2) out.largos.push(e.tagName + '.' + e.className.toString().slice(0, 30) + ' @' + Math.round(rc.right)); }
    out.semNome = [...new Set(out.semNome)].slice(0, 6); out.largos = [...new Set(out.largos)].slice(0, 6); return out;
  });
  const novos = erros.splice(0).filter(e => !/Failed to load resource|404/.test(e));
  if (r.lateral > 2 || r.semNome.length || r.largos.length || novos.length) rel.push({ tela: nome, ...r, erros: novos });
  await page.screenshot({ path: `shots/v-${papel}-${largura}-${nome}.png`, fullPage: true });
}
for (const pg of ['home', 'checkin', 'students', 'graduation', 'more']) { await page.evaluate(p => goPage(p), pg).catch(e => rel.push({ tela: pg, erros: [String(e.message)] })); await checar(pg); }
for (const m of MODOS) { await page.evaluate(async m => { goPage('more'); await renderMore(m); }, m).catch(e => rel.push({ tela: 'more:' + m, erros: [String(e.message).slice(0, 200)] })); await checar('more-' + m); }
fs.writeFileSync(`varredura-${papel}-${largura}.json`, JSON.stringify(rel, null, 1));
console.log(papel, largura, 'telas com aviso:', rel.length);
for (const x of rel) console.log('-', x.tela, x.lateral > 2 ? `lateral ${x.lateral}px` : '', x.semNome?.length ? `semNome ${x.semNome.length}: ${x.semNome[0]}` : '', x.largos?.length ? `largos: ${x.largos.join('; ')}` : '', x.erros?.length ? `ERROS: ${x.erros.join(' | ').slice(0, 300)}` : '');
await b.close();
