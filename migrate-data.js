import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const serviceAccount = require('./service-account.json');

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

const GOOGLE_UID = '4RrgsqB46meuLZdmV1Z4J0jfJ2w1';
const ANONYMOUS_UIDS = [
  'BxmiLaoB1rY8ebX8EzUZk6RchvE3',
  'kUo0bzVhaDf7RoEnW1xplCos1LP2',
  'JJJCQQOVbJcESpHCuzaEWvPAJTo2',
  'Ea9B3vPq5vUVC3zAuWX71FkYmPz1',
  'MOy8lNLyfgVf2SuN0yMliPbfBlA2'
];

async function migrateUserData(fromUid, toUid) {
  console.log(`\nMigrando datos de ${fromUid} -> ${toUid}`);

  // 1. Migrar profile
  const fromProfileRef = db.doc(`users/${fromUid}/profile/data`);
  const toProfileRef = db.doc(`users/${toUid}/profile/data`);
  const profileSnap = await fromProfileRef.get();

  if (profileSnap.exists) {
    await toProfileRef.set(profileSnap.data(), { merge: true });
    console.log('  ✓ Profile migrado');
  }

  // 2. Migrar patients
  const fromPatientsRef = db.collection(`users/${fromUid}/patients`);
  const fromPatientsSnap = await fromPatientsRef.get();

  const patientIdMap = {};
  for (const doc of fromPatientsSnap.docs) {
    const oldId = doc.id;
    const newId = oldId === fromUid ? toUid : `${toUid}_${oldId}`;
    patientIdMap[oldId] = newId;

    const toPatientRef = db.doc(`users/${toUid}/patients/${newId}`);
    await toPatientRef.set(doc.data(), { merge: true });
    console.log(`  ✓ Patient ${oldId} -> ${newId}`);
  }

  // 3. Migrar medical_records
  const recordsQuery = db.collection('medical_records').where('userId', '==', fromUid);
  const recordsSnap = await recordsQuery.get();

  for (const doc of recordsSnap.docs) {
    const data = doc.data();
    data.userId = toUid;

    if (data.patientId && patientIdMap[data.patientId]) {
      data.patientId = patientIdMap[data.patientId];
    }

    const newRecordId = doc.id.replace(fromUid, toUid);
    await db.doc(`medical_records/${newRecordId}`).set(data);
    console.log(`  ✓ Record ${doc.id} -> ${newRecordId}`);

    await doc.ref.delete();
  }

  // 4. Migrar citas
  const citasQuery = db.collection('citas').where('userId', '==', fromUid);
  const citasSnap = await citasQuery.get();

  for (const doc of citasSnap.docs) {
    const data = doc.data();
    data.userId = toUid;

    const newCitaId = doc.id.replace(fromUid, toUid);
    await db.doc(`citas/${newCitaId}`).set(data);
    console.log(`  ✓ Cita ${doc.id} -> ${newCitaId}`);

    await doc.ref.delete();
  }

  console.log(`  ✓ Migración de ${fromUid} completada`);
}

async function main() {
  console.log('=== Migración de datos Firebase ===');
  console.log(`Destino: ${GOOGLE_UID}`);
  console.log(`Orígenes: ${ANONYMOUS_UIDS.length} usuarios anónimos`);

  for (const anonUid of ANONYMOUS_UIDS) {
    try {
      await migrateUserData(anonUid, GOOGLE_UID);
    } catch (err) {
      console.error(`  ✗ Error migrando ${anonUid}:`, err.message);
    }
  }

  console.log('\n=== Migración completada ===');
  process.exit(0);
}

main().catch(console.error);
