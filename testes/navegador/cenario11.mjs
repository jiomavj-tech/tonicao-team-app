// Esqueci a senha: o pedido sai e o e-mail é pedido em português.
import { abrir, URL } from './lib.mjs';
const res = []; const ok = (n, c, x = '') => res.push(`${c ? 'OK   ' : 'FALHA'} ${n}${x ? ' — ' + x : ''}`);
const { b, page, erros } = await abrir();
await page.goto(URL); await page.waitForSelector('#cloudEmail');
const lang = await page.evaluate(() => TonicaoFirebase.auth.languageCode);
ok('login do Firebase em português', lang === 'pt-BR', String(lang));
await page.fill('#cloudEmail', 'aluno@teste.com');
await page.evaluate(async () => { await cloudForgotPassword(); }); await page.waitForTimeout(1500);
const t = await page.evaluate(() => document.getElementById('toast')?.textContent || '');
const codes = await fetch('http://127.0.0.1:9099/emulator/v1/projects/tonicao-sul-ilha/oobCodes').then(r => r.json());
ok('pedido de nova senha enviado', /Enviamos/.test(t) && (codes.oobCodes || []).some(c => c.email === 'aluno@teste.com' && c.requestType === 'PASSWORD_RESET'), t);
ok('sem erro de JavaScript', !erros.some(e => e.startsWith('ERRO JS')), erros.filter(e => e.startsWith('ERRO JS')).join(' | '));
console.log(res.join('\n')); await b.close();
