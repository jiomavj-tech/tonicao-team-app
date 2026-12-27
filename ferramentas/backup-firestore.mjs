// Copia de segurança do Firestore da academia, no formato que o app importa (Mais → Backup → Mesclar dados).
// Uso: GOOGLE_APPLICATION_CREDENTIALS=chave.json node ferramentas/backup-firestore.mjs saida.json
//      (no simulador: FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node ferramentas/backup-firestore.mjs saida.json)
// Precisa do pacote firebase-admin (npm i firebase-admin@12).
import fs from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const PROJETO = process.env.FIREBASE_PROJECT || 'tonicao-sul-ilha';
const ACADEMIA = process.env.ACADEMIA || 'tonicao-sul-ilha';
const saida = process.argv[2] || 'backup-atual.json';
// Mesmas tabelas que o app guarda no aparelho (sync.js/db.js). As outras coleções vão em "servidor".
const DO_APP = new Set(["students","classSessions","attendance","gradingHistory","gradingPlans","gradingAssignments","gradingReminders","pointsLedger","events","techniques","notifications","paymentStatus","academyContent","timerPresets","sequenceRules","academyTimeline","academyGallery","academyRules","scoreRules","referenceMaterials","classSchedule","classBookings","studentPhotos","registrationRequests"]);

initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId: PROJETO } : { credential: applicationDefault(), projectId: PROJETO });
const db = getFirestore();

const limpo = v => {
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(limpo);
  if (v && typeof v === 'object' && v.constructor === Object) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limpo(x)]));
  if (v && typeof v === 'object' && typeof v.path === 'string') return v.path; // referência
  return v;
};
// Igual ao app (remote-sync.js): o registro mora em "json"; sem ele, os próprios campos menos os de controle.
function paraApp(id, d) {
  let v;
  if (typeof d.json === 'string') { try { v = JSON.parse(d.json); } catch { v = {}; } }
  else { v = { ...d }; delete v._srv; delete v._by; delete v._deleted; delete v.json; v = limpo(v); }
  if (d.progress && v.progress === undefined) v.progress = d.progress;
  if (d.status && v.status === undefined) v.status = d.status;
  v.id = v.id || id;
  return v;
}

const acad = db.collection('academies').doc(ACADEMIA);
const raiz = await acad.get();
const pacote = { format: 'tonicao-sync', version: 1, generatedAt: new Date().toISOString(), scope: 'backup-servidor', academyId: ACADEMIA, data: {}, servidor: { academia: raiz.exists ? limpo(raiz.data()) : null } };
let total = 0;
for (const col of await acad.listCollections()) {
  const snap = await col.get();
  const docs = snap.docs.filter(d => !d.data()._deleted);
  total += docs.length;
  if (DO_APP.has(col.id)) pacote.data[col.id] = docs.map(d => paraApp(d.id, d.data()));
  else pacote.servidor[col.id] = docs.map(d => ({ id: d.id, ...limpo(d.data()) }));
  console.log(`${col.id}: ${docs.length}`);
}
if (!total) { console.error('Backup vazio: nada foi gravado, para não apagar um backup bom por cima.'); process.exit(2); }
fs.writeFileSync(saida, JSON.stringify(pacote));
console.log(`OK: ${total} registros em ${saida} (${Math.round(fs.statSync(saida).size / 1024)} KB)`);
