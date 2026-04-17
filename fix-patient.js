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

async function fixPatient() {
  console.log('=== Creando paciente desde profile ===\n');

  // 1. Leer el profile
  const profileRef = db.doc(`users/${GOOGLE_UID}/profile/data`);
  const profileSnap = await profileRef.get();

  if (!profileSnap.exists) {
    console.log('❌ No existe profile');
    process.exit(1);
  }

  const profileData = profileSnap.data();
  console.log('Profile encontrado:', profileData.name);

  // 2. Crear el paciente con el mismo UID (para que los records coincidan)
  const patientRef = db.doc(`users/${GOOGLE_UID}/patients/${GOOGLE_UID}`);
  await patientRef.set({
    name: profileData.name,
    age: profileData.age,
    gender: profileData.gender,
    photo: profileData.photo,
    createdAt: Date.now()
  });

  console.log(`✓ Paciente creado: ${profileData.name}`);
  console.log(`✓ ID del paciente: ${GOOGLE_UID}`);
  console.log('\n=== Listo ===');
  console.log('Ahora recarga la app en tu celular, los datos deberían aparecer.');
  process.exit(0);
}

fixPatient().catch(console.error);
