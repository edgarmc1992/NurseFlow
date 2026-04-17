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

async function diagnoseUser() {
  console.log(`=== Diagnóstico para usuario ${GOOGLE_UID} ===\n`);

  // 1. Verificar profile
  const profileRef = db.doc(`users/${GOOGLE_UID}/profile/data`);
  const profileSnap = await profileRef.get();
  console.log('1. Profile:', profileSnap.exists ? profileSnap.data() : 'NO EXISTE');

  // 2. Verificar pacientes
  const patientsRef = db.collection(`users/${GOOGLE_UID}/patients`);
  const patientsSnap = await patientsRef.get();
  console.log(`\n2. Pacientes encontrados: ${patientsSnap.size}`);
  patientsSnap.forEach(doc => {
    console.log(`   - ID: ${doc.id}, Datos:`, doc.data());
  });

  // 3. Verificar medical_records con userId
  const recordsQuery = db.collection('medical_records').where('userId', '==', GOOGLE_UID);
  const recordsSnap = await recordsQuery.get();
  console.log(`\n3. Medical Records con userId=${GOOGLE_UID}: ${recordsSnap.size}`);

  // 4. Ver citas
  const citasQuery = db.collection('citas').where('userId', '==', GOOGLE_UID);
  const citasSnap = await citasQuery.get();
  console.log(`\n4. Citas con userId=${GOOGLE_UID}: ${citasSnap.size}`);

  // 5. Buscar documentos que contengan el UID en su ID (migración)
  const allRecords = await db.collection('medical_records').get();
  let migratedRecords = 0;
  allRecords.forEach(doc => {
    if (doc.id.includes(GOOGLE_UID)) {
      migratedRecords++;
    }
  });
  console.log(`\n5. Records migrados (ID contiene UID): ${migratedRecords}`);

  console.log('\n=== Fin del diagnóstico ===');
  process.exit(0);
}

diagnoseUser().catch(console.error);
