const { initializeApp } = require('firebase-admin/app');
const { getFirestore, getDocs, collection, doc, setDoc, deleteDoc, query, where } = require('firebase-admin/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBTsnhdhY6YqVnhLbBr5aqRriT73kGYoE0",
  authDomain: "nurseflow-db.firebaseapp.com",
  projectId: "nurseflow-db",
  storageBucket: "nurseflow-db.firebasestorage.app",
  messagingSenderId: "346151860868",
  appId: "1:346151860868:web:33175cb7131efaf83ba0d1"
};

initializeApp();
const db = getFirestore();

async function migrateData() {
  const oldUid = process.argv[2] || prompt('Ingresa el UID anónimo viejo (lo encuentras en Firebase Console > users):');
  const newUid = process.argv[3] || prompt('Ingresa tu UID nuevo (de tu cuenta email/google):');

  if (!oldUid || !newUid) {
    console.log('Uso: node migrate.js <uid-viejo> <uid-nuevo>');
    process.exit(1);
  }

  console.log(`Migrando de ${oldUid} a ${newUid}...`);

  // Migrar profile
  const profileRef = doc(db, 'users', oldUid, 'profile', 'data');
  const profileSnap = await getDocs(collection(db, 'users', oldUid, 'profile'));
  for (const docSnap of profileSnap.docs) {
    await setDoc(doc(db, 'users', newUid, 'profile', docSnap.id), docSnap.data());
    console.log(`  Profile: ${docSnap.id}`);
  }

  // Migrar patients
  const patientsSnap = await getDocs(collection(db, 'users', oldUid, 'patients'));
  for (const docSnap of patientsSnap.docs) {
    await setDoc(doc(db, 'users', newUid, 'patients', docSnap.id), docSnap.data());
    console.log(`  Patient: ${docSnap.id} - ${docSnap.data().name}`);
  }

  // Migrar medical_records (cambiar userId)
  const recordsQ = query(collection(db, 'medical_records'), where('userId', '==', oldUid));
  const recordsSnap = await getDocs(recordsQ);
  for (const docSnap of recordsSnap.docs) {
    await setDoc(docSnap.ref, { userId: newUid }, { merge: true });
    console.log(`  Record: ${docSnap.id}`);
  }

  // Migrar citas (cambiar userId)
  const citasQ = query(collection(db, 'citas'), where('userId', '==', oldUid));
  const citasSnap = await getDocs(citasQ);
  for (const docSnap of citasSnap.docs) {
    await setDoc(docSnap.ref, { userId: newUid }, { merge: true });
    console.log(`  Cita: ${docSnap.id}`);
  }

  console.log('¡Migración completa!');
}

function prompt(question) {
  return '';
}

migrateData().catch(console.error);
