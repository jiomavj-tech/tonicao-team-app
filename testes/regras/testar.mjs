// Testa as regras do Firestore do Tonicão no simulador. Uso: node testar.mjs <arquivo-de-regras>
import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, getDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
const rules = fs.readFileSync(process.argv[2], 'utf8');
const env = await initializeTestEnvironment({ projectId: 'demo-tonicao', firestore: { rules, host: '127.0.0.1', port: Number(process.env.FIRESTORE_PORT || 8080) } });
const A = 'academies/tonicao-sul-ilha';
const tok = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), x => x.toString(16).padStart(2, '0')).join('');
const fotoReal = 'data:image/jpeg;base64,' + Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString('base64').repeat(3);
let ok = 0, falhas = [];
async function caso(nome, esperado, fn) {
  try { await (esperado ? assertSucceeds(fn()) : assertFails(fn())); ok++; }
  catch (e) { falhas.push(`${esperado ? 'DEVIA PASSAR' : 'DEVIA BLOQUEAR'}: ${nome} — ${String(e.message || e).slice(0, 160)}`); }
}
async function semear() {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    await setDoc(doc(d, A), { name: 'Tonicão', ownerUid: 'dono', accessStatus: 'active' });
    await setDoc(doc(d, A + '/members/dono'), { role: 'admin', active: true, studentId: '' });
    await setDoc(doc(d, A + '/members/prof1'), { role: 'professor', active: true, studentId: '' });
    await setDoc(doc(d, A + '/members/aluno1'), { role: 'aluno', active: true, studentId: 'stu1', dependentStudentIds: ['stu2'] });
    await setDoc(doc(d, A + '/registrationInvites/conviteprof0001'), { name: 'Maria "Mari" Souza', phone: '48999990000', status: 'invited', source: 'professor_invite', inviteToken: 'conviteprof0001', createdAt: new Date().toISOString(), expiresAtMs: Date.now() + 3600e3 });
  });
}
const meta = uid => ({ _srv: serverTimestamp(), _by: uid || 'public' });
const pub = () => env.unauthenticatedContext().firestore();
const as = uid => env.authenticatedContext(uid).firestore();
const agora = new Date().toISOString();
const self = (x = {}) => ({ name: 'João da Silva', phone: '(48) 99999-0000', birth: '1990-05-01', graduationTrack: 'adulto', guardianName: '', guardianPhone: '', note: "Treino às 19h, joelho operado (D'Ávila)", privacyConsentAt: agora, guardianConsentAt: '', status: 'pending', source: 'self', inviteToken: 'x', createdAt: agora, ...x });

await semear();
// ---- Cadastro sem login (autocadastro)
await caso('autocadastro adulto normal', true, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t }), ...meta() }); });
await caso('autocadastro kids normal', true, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, graduationTrack: 'kids', birth: '2016-03-02', guardianName: 'Ana Paula', guardianPhone: '48988887777', guardianConsentAt: agora }), ...meta() }); });
await caso('autocadastro com código no nome', false, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, name: '<img src=x onerror=alert(1)>' }), ...meta() }); });
await caso('autocadastro com aspas na observação', false, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, note: 'a" onmouseover="x' }), ...meta() }); });
await caso('autocadastro com id malicioso', false, () => setDoc(doc(pub(), A + "/registrationInvites/x'),alert(1),('"), { ...self(), ...meta() }));
await caso('autocadastro com e-mail', true, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, email: 'joao@gmail.com' }), ...meta() }); });
await caso('autocadastro com e-mail em código', false, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, email: '"><img src=x>' }), ...meta() }); });
await caso('autocadastro com campo estranho', false, () => { const t = tok(); return setDoc(doc(pub(), A + '/registrationInvites/' + t), { ...self({ inviteToken: t, role: 'admin' }), ...meta() }); });
// ---- Convite do professor
await caso('professor cria convite', true, () => { const t = tok(); return setDoc(doc(as('prof1'), A + '/registrationInvites/' + t), { name: 'Pedro', phone: '48', status: 'invited', source: 'professor_invite', inviteToken: t, createdAt: agora, expiresAtMs: Date.now() + 72 * 3600e3, ...meta('prof1') }); });
// ---- Aluno completa o convite (sem login), como o app manda (todos os campos limpos)
const completa = (x = {}) => ({ status: 'awaiting_approval', completedAt: agora, name: 'Maria Mari Souza', phone: '48999990000', email: 'maria@ex.com', birth: '2000-01-01', graduationTrack: 'adulto', belt: 'Azul', stripes: 2, guardianName: '', guardianPhone: '', emergencyName: 'Carlos', emergencyPhone: '4833334444', note: '', privacyConsentAt: agora, guardianConsentAt: '', ...meta(), ...x });
await caso('aluno completa convite com código', false, () => updateDoc(doc(pub(), A + '/registrationInvites/conviteprof0001'), completa({ emergencyName: '<b>x</b>' })));
await caso('aluno completa convite normal', true, () => updateDoc(doc(pub(), A + '/registrationInvites/conviteprof0001'), completa()));
await caso('professor aprova pedido', true, () => updateDoc(doc(as('prof1'), A + '/registrationInvites/conviteprof0001'), { status: 'approved', studentId: 'stu9', decidedAt: agora, ...meta('prof1') }));
// ---- Pedido de dependente (família)
const fam = (x = {}) => ({ name: 'Lucas Júnior', phone: '', birth: '2018-07-07', graduationTrack: 'kids', belt: 'Branca', stripes: 0, guardianName: 'João', guardianPhone: '48999990000', guardianUserId: 'aluno1', guardianStudentId: 'stu1', relationship: 'filho', status: 'pending', source: 'family', inviteToken: 'x', privacyConsentAt: agora, guardianConsentAt: agora, createdAt: agora, ...meta('aluno1'), ...x });
await caso('responsável pede dependente', true, () => { const id = 'famreq-' + crypto.randomUUID(); return setDoc(doc(as('aluno1'), A + '/registrationInvites/' + id), fam({ inviteToken: id })); });
await caso('responsável pede dependente com código', false, () => { const id = 'famreq-' + crypto.randomUUID(); return setDoc(doc(as('aluno1'), A + '/registrationInvites/' + id), fam({ inviteToken: id, name: 'x<script>' })); });
// ---- Primeiro login (conta pendente)
const membro = (uid, x = {}) => ({ uid, name: "José D'Ávila", email: 'jose@gmail.com', picture: 'https://lh3.googleusercontent.com/a/ACg8ocK123=s96-c', provider: 'google', role: 'aluno', studentId: '', active: false, createdAt: agora, ...meta(uid), ...x });
await caso('primeiro login com Google', true, () => setDoc(doc(as('novo1'), A + '/members/novo1'), membro('novo1')));
await caso('primeiro login com e-mail e sem foto', true, () => setDoc(doc(as('novo2'), A + '/members/novo2'), membro('novo2', { picture: '', provider: 'password' })));
await caso('primeiro login com nome em código', false, () => setDoc(doc(as('novo3'), A + '/members/novo3'), membro('novo3', { name: '<svg onload=alert(1)>' })));
await caso('primeiro login com foto javascript:', false, () => setDoc(doc(as('novo4'), A + '/members/novo4'), membro('novo4', { picture: 'javascript:alert(1)' })));
await caso('primeiro login tentando virar professor', false, () => setDoc(doc(as('novo5'), A + '/members/novo5'), membro('novo5', { role: 'professor' })));
// ---- Foto do aluno
await caso('aluno grava a própria foto (jpeg ~250 KB)', true, () => setDoc(doc(as('aluno1'), A + '/studentPhotos/stu1'), { id: 'stu1', photo: fotoReal, updatedAt: agora, ...meta('aluno1') }));
await caso('aluno grava foto do dependente', true, () => setDoc(doc(as('aluno1'), A + '/studentPhotos/stu2'), { id: 'stu2', photo: fotoReal, updatedAt: agora, ...meta('aluno1') }));
await caso('aluno apaga a própria foto', true, () => setDoc(doc(as('aluno1'), A + '/studentPhotos/stu1'), { id: 'stu1', _deleted: true, ...meta('aluno1') }));
await caso('professor grava foto de aluno', true, () => setDoc(doc(as('prof1'), A + '/studentPhotos/stu3'), { id: 'stu3', photo: fotoReal, updatedAt: agora, ...meta('prof1') }));
await caso('aluno grava foto com código', false, () => setDoc(doc(as('aluno1'), A + '/studentPhotos/stu1'), { id: 'stu1', photo: 'x" onerror="alert(1)', updatedAt: agora, ...meta('aluno1') }));
await caso('aluno grava foto de outro aluno', false, () => setDoc(doc(as('aluno1'), A + '/studentPhotos/stu5'), { id: 'stu5', photo: fotoReal, updatedAt: agora, ...meta('aluno1') }));
// ---- Exclusão de conta (v0.75)
const pedido = (uid, x = {}) => ({ uid, name: 'Aluno Um', email: 'a1@x.com', studentId: 'stu1', dependentStudentIds: ['stu2'], createdAt: agora, status: 'pending', ...meta(uid), ...x });
await caso('aluno registra pedido de exclusão', true, () => setDoc(doc(as('aluno1'), A + '/deletionRequests/aluno1'), pedido('aluno1')));
await caso('pedido de exclusão no nome de outro', false, () => setDoc(doc(as('aluno1'), A + '/deletionRequests/prof1'), pedido('prof1')));
await caso('pedido de exclusão com código', false, () => setDoc(doc(as('novo1'), A + '/deletionRequests/novo1'), pedido('novo1', { name: '<img src=x>' })));
await caso('professor lê o pedido', true, () => getDoc(doc(as('prof1'), A + '/deletionRequests/aluno1')));
await caso('outro aluno não lê o pedido', false, () => getDoc(doc(as('novo2'), A + '/deletionRequests/aluno1')));
await caso('professor marca o pedido como feito', true, () => updateDoc(doc(as('prof1'), A + '/deletionRequests/aluno1'), { status: 'done', doneAt: agora, doneBy: 'prof1', ...meta('prof1') }));
await caso('aluno apaga a própria conta', true, () => deleteDoc(doc(as('aluno1'), A + '/members/aluno1')));
await caso('aluno não apaga a conta de outro', false, () => deleteDoc(doc(as('novo1'), A + '/members/prof1')));
await caso('professor não apaga a própria conta por aqui', false, () => deleteDoc(doc(as('prof1'), A + '/members/prof1')));
// ---- Dono protegido (v0.84)
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), A + '/members/admin2'), { role: 'admin', active: true, studentId: '' }); });
await caso('dono não desativa a própria conta', false, () => updateDoc(doc(as('dono'), A + '/members/dono'), { active: false, ...meta('dono') }));
await caso('dono não vira aluno sozinho', false, () => updateDoc(doc(as('dono'), A + '/members/dono'), { role: 'aluno', ...meta('dono') }));
await caso('dono troca o próprio nome', true, () => updateDoc(doc(as('dono'), A + '/members/dono'), { name: 'Fernando', role: 'admin', active: true, ...meta('dono') }));
await caso('outro administrador não desativa o dono', false, () => updateDoc(doc(as('admin2'), A + '/members/dono'), { active: false, ...meta('admin2') }));
await caso('outro administrador não apaga o dono', false, () => deleteDoc(doc(as('admin2'), A + '/members/dono')));
await caso('administrador não desativa a si mesmo', false, () => updateDoc(doc(as('admin2'), A + '/members/admin2'), { active: false, ...meta('admin2') }));
await caso('dono desativa professor', true, () => updateDoc(doc(as('dono'), A + '/members/prof1'), { active: false, ...meta('dono') }));
await caso('dono reativa professor', true, () => updateDoc(doc(as('dono'), A + '/members/prof1'), { active: true, ...meta('dono') }));
await caso('dono rebaixa outro administrador', true, () => updateDoc(doc(as('dono'), A + '/members/admin2'), { role: 'professor', ...meta('dono') }));
// ---- Leitura pública do convite (link do aluno)
await caso('ler convite pelo link sem login', true, () => getDoc(doc(pub(), A + '/registrationInvites/conviteprof0001')));

console.log(`OK: ${ok}  FALHAS: ${falhas.length}`); for (const f of falhas) console.log(' - ' + f);
await env.cleanup(); process.exit(falhas.length ? 1 : 0);
