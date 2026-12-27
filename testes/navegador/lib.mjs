// Ferramentas para testar o Tonicão no navegador contra o simulador do Firebase (veja testes/LEIA-ME.md).
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
export const EXE = process.env.CHROME || undefined; // caminho de um Chromium; vazio = o do Playwright
export const URL = process.env.APP_URL || 'http://127.0.0.1:5500/tonicao-team-app/';
const FB = new globalThis.URL('../node_modules/firebase/', import.meta.url).pathname;
const LIGA_EMU = `\n;(function(){var oi=firebase.initializeApp;firebase.initializeApp=function(c,n){var app=oi.apply(firebase,arguments);try{app.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true})}catch(e){console.log('emu auth',e)}try{app.firestore().useEmulator('127.0.0.1',8080)}catch(e){console.log('emu fs',e)}return app}})();\n`;
export async function abrir({ viewport = { width: 390, height: 844 }, browser, semAvisos = true, sw = false, escala = 2 } = {}) {
  const b = browser || await chromium.launch({ executablePath: EXE });
  const ctx = await b.newContext({ viewport, deviceScaleFactor: escala, isMobile: true, hasTouch: true, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: sw ? 'allow' : 'block' });
  const erros = [];
  await ctx.route('https://www.gstatic.com/firebasejs/**', async r => {
    const nome = r.request().url().split('/').pop();
    let body = fs.readFileSync(FB + nome, 'utf8');
    if (nome === 'firebase-firestore-compat.js') body += LIGA_EMU;
    await r.fulfill({ status: 200, contentType: 'application/javascript', body });
  });
  await ctx.route(u => !/^http:\/\/(127\.0\.0\.1|localhost)/.test(u.href) && !u.href.startsWith('https://www.gstatic.com/firebasejs/') && !u.href.startsWith('data:') && !u.href.startsWith('blob:'), r => r.abort());
  if (semAvisos) await ctx.addInitScript(() => { try { for (const r of ['aluno','professor','admin']) localStorage.setItem('tonicao-help-seen-' + r, '1'); localStorage.setItem('tonicao_instalado', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  page.on('pageerror', e => erros.push('ERRO JS: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 300)); });
  page.on('dialog', d => (page.respostaDialogo || (x => x.accept()))(d));
  return { b, ctx, page, erros };
}
export async function criarConta(email, senha) {
  const r = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: senha, returnSecureToken: true }) });
  const j = await r.json(); if (!j.localId) throw new Error(JSON.stringify(j)); return j.localId;
}
export async function limparTudo() {
  await fetch('http://127.0.0.1:8080/emulator/v1/projects/tonicao-sul-ilha/databases/(default)/documents', { method: 'DELETE' });
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/tonicao-sul-ilha/accounts', { method: 'DELETE' });
}
// grava documento ignorando as regras (como dono do projeto)
export async function gravar(caminho, campos) {
  const conv = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : Array.isArray(v) ? { arrayValue: { values: v.map(conv) } } : typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, conv(x)])) } } : { stringValue: String(v) };
  const r = await fetch(`http://127.0.0.1:8080/v1/projects/tonicao-sul-ilha/databases/(default)/documents/${caminho}`, { method: 'PATCH', headers: { 'content-type': 'application/json', Authorization: 'Bearer owner' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, conv(v)])) }) });
  if (!r.ok) throw new Error(caminho + ' ' + await r.text());
}
export async function ler(caminho) {
  const r = await fetch(`http://127.0.0.1:8080/v1/projects/tonicao-sul-ilha/databases/(default)/documents/${caminho}`, { headers: { Authorization: 'Bearer owner' } });
  return r.ok ? r.json() : null;
}
export async function listar(caminho) {
  const r = await fetch(`http://127.0.0.1:8080/v1/projects/tonicao-sul-ilha/databases/(default)/documents/${caminho}?pageSize=300`, { headers: { Authorization: 'Bearer owner' } });
  const j = await r.json(); return j.documents || [];
}
export async function entrar(page, email, senha) {
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForSelector('#cloudEmail', { timeout: 20000 });
  await page.fill('#cloudEmail', email); await page.fill('#cloudPass', senha);
  await page.evaluate(() => cloudLoginAuth());
  await page.waitForTimeout(5000);
  await fecharAvisos(page);
}
export async function fecharAvisos(page) {
  for (let i = 0; i < 4; i++) {
    const b = page.locator('button:visible', { hasText: /^(Entendi|Agora não|Fechar|Pular)$/ }).first();
    if (await b.count()) { await b.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(400); } else break;
  }
}
