import React, { useState, useEffect, useMemo, useRef, useCallback, memo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, onSnapshot, addDoc, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Activity,
  User,
  Camera,
  Plus,
  Clock,
  Heart,
  Printer,
  Users,
  ChevronDown,
  Trash2,
  Stethoscope,
  X,
  Calendar,
  CheckCircle2
} from 'lucide-react';

const DEVICE_ID_KEY = 'nurseflow_device_id';
const DEVICE_ID = (() => {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = 'device_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
})();

const getDeviceId = () => DEVICE_ID;

const firebaseConfig = {
  apiKey: "AIzaSyBTsnhdhY6YqVnhLbBr5aqRriT73kGYoE0",
  authDomain: "nurseflow-db.firebaseapp.com",
  projectId: "nurseflow-db",
  storageBucket: "nurseflow-db.firebasestorage.app",
  messagingSenderId: "346151860868",
  appId: "1:346151860868:web:33175cb7131efaf83ba0d1",
  measurementId: "G-WB3G7TL3H0"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SPECIALTIES = [
  "Medicina General",
  "Cardiología",
  "Endocrinología",
  "Gastroenterología",
  "Neumología",
  "Neurología",
  "Oncología",
  "Nefrología",
  "Reumatología",
  "Hematología",
  "Dermatología",
  "Infectología",
  "Psiquiatría",
  "Oftalmología",
  "Otorrinolaringología",
  "Urología",
  "Ginecología",
  "Obstetricia",
  "Pediatría",
  "Geriatría",
  "Medicina Familiar",
  "Medicina Intensiva",
  "Cirugía General",
  "Ortopedia y Traumatología",
  "Neurocirugía",
  "Cirugía Cardiovascular",
  "Anestesiología",
  "Radiología",
  "Patología Clínica",
  "Medicina de Rehabilitación",
  "Odontología",
  "Nutrición",
  "Fisioterapia",
  "Podología",
  "Enfermería",
  "Obstetricia",
  "Fonoaudiología",
  "Terapia Ocupacional",
  "Psicología Clínica"
];

const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

const ShiftRow = memo(({ day, shift, initialData, onSave, onOpenCitas, hasCitas }) => {
  const [localData, setLocalData] = useState(initialData);

  useEffect(() => {
    setLocalData(initialData);
  }, [initialData]);

  const handleChange = (field, value) => {
    setLocalData(prev => ({ ...prev, [field]: value }));
  };

  const handleBlur = () => {
    if (JSON.stringify(localData) !== JSON.stringify(initialData)) {
      onSave(day, shift, localData);
    }
  };

  return (
    <div className="p-3 bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
      {/* Mobile layout */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter ${shift === 'M' ? 'bg-blue-100 text-blue-700' : shift === 'T' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>
            {shift === 'M' ? 'Mañana' : shift === 'T' ? 'Tarde' : 'Noche'}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold">
            <Clock className="w-3 h-3" />
            <input
              type="time"
              className="bg-transparent border-none p-0 w-16 focus:ring-0 outline-none font-bold text-xs"
              value={localData.time || ''}
              onChange={(e) => handleChange('time', e.target.value)}
              onBlur={handleBlur}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="relative">
            <input
              type="number" placeholder="Sis."
              className="w-full border rounded-lg p-2 text-xs text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50/50"
              value={localData.sys || ''}
              onChange={(e) => handleChange('sys', e.target.value)}
              onBlur={handleBlur}
            />
            <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-slate-300">mmHg</span>
          </div>
          <div className="relative">
            <input
              type="number" placeholder="Dia."
              className="w-full border rounded-lg p-2 text-xs text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50/50"
              value={localData.dia || ''}
              onChange={(e) => handleChange('dia', e.target.value)}
              onBlur={handleBlur}
            />
            <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-slate-300">mmHg</span>
          </div>
          <div className="relative">
            <input
              type="number" placeholder="FC"
              className="w-full border rounded-lg p-2 text-xs text-center font-bold focus:ring-2 focus:ring-red-500 outline-none bg-red-50/30"
              value={localData.hr || ''}
              onChange={(e) => handleChange('hr', e.target.value)}
              onBlur={handleBlur}
            />
            <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-red-300">lat/min</span>
          </div>
        </div>
        {shift === 'M' ? (
          <div className="relative mt-2">
            <input
              type="number" placeholder="Peso (kg)"
              className="w-full border rounded-lg p-2 text-xs text-center font-bold focus:ring-2 focus:ring-green-500 outline-none bg-green-50/50"
              value={localData.weight || ''}
              onChange={(e) => handleChange('weight', e.target.value)}
              onBlur={handleBlur}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-green-600">kg</span>
          </div>
        ) : (
          <button
            onClick={() => onOpenCitas(day, shift)}
            className={`w-full mt-2 flex items-center justify-center gap-1 rounded-lg p-2 text-xs font-black uppercase transition-colors ${hasCitas ? 'bg-green-100 hover:bg-green-200 text-green-700' : 'bg-purple-100 hover:bg-purple-200 text-purple-700'}`}
          >
            {hasCitas ? <CheckCircle2 className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            Citas Médicas
          </button>
        )}
      </div>
      {/* Desktop layout */}
      <div className="hidden sm:grid sm:grid-cols-6 sm:gap-1 sm:items-center">
        <div className="flex flex-col gap-1">
          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded w-fit uppercase tracking-tighter ${shift === 'M' ? 'bg-blue-100 text-blue-700' : shift === 'T' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>
            {shift === 'M' ? 'Mañana' : shift === 'T' ? 'Tarde' : 'Noche'}
          </span>
          <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold">
            <Clock className="w-2.5 h-2.5" />
            <input
              type="time"
              className="bg-transparent border-none p-0 w-full focus:ring-0 outline-none font-bold"
              value={localData.time || ''}
              onChange={(e) => handleChange('time', e.target.value)}
              onBlur={handleBlur}
            />
          </div>
        </div>
        <div className="relative">
          <input
            type="number" placeholder="Sis."
            className="w-full border rounded-xl p-2 text-xs text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50/50"
            value={localData.sys || ''}
            onChange={(e) => handleChange('sys', e.target.value)}
            onBlur={handleBlur}
          />
          <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-slate-300">mmHg</span>
        </div>
        <div className="relative">
          <input
            type="number" placeholder="Dia."
            className="w-full border rounded-xl p-2 text-xs text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50/50"
            value={localData.dia || ''}
            onChange={(e) => handleChange('dia', e.target.value)}
            onBlur={handleBlur}
          />
          <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-slate-300">mmHg</span>
        </div>
        <div className="relative">
          <input
            type="number" placeholder="FC"
            className="w-full border rounded-xl p-2 text-xs text-center font-bold focus:ring-2 focus:ring-red-500 outline-none bg-red-50/30"
            value={localData.hr || ''}
            onChange={(e) => handleChange('hr', e.target.value)}
            onBlur={handleBlur}
          />
          <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-red-300">lat/min</span>
        </div>
        {shift === 'M' ? (
          <div className="relative">
            <input
              type="number" placeholder="Kg"
              className="w-full border rounded-xl p-2 text-xs text-center font-bold focus:ring-2 focus:ring-green-500 outline-none bg-green-50/50"
              value={localData.weight || ''}
              onChange={(e) => handleChange('weight', e.target.value)}
              onBlur={handleBlur}
            />
            <span className="absolute right-1 bottom-0.5 text-[6px] font-black text-green-600">kg</span>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <button
              onClick={() => onOpenCitas(day, shift)}
              className={`flex items-center justify-center gap-1 rounded-xl p-2 text-[9px] font-black uppercase transition-colors ${hasCitas ? 'bg-green-100 hover:bg-green-200 text-green-700' : 'bg-purple-100 hover:bg-purple-200 text-purple-700'}`}
            >
              {hasCitas ? <CheckCircle2 className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
              Citas
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

const ClinicalSVGChart = memo(({ startDay, endDay, svgRef, records, userId, currentMonth }) => {
  const width = 800;
  const height = 400;
  const padding = { top: 60, right: 40, bottom: 80, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const daysCount = endDay - startDay + 1;
  const dx = chartWidth / (daysCount * 3);
  const getY = (val) => padding.top + chartHeight - ((val - 40) / (250 - 40)) * chartHeight;

  // Responsive breakpoints for mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  const bpRects = [];
  const hrPoints = [];
  const shiftLabels = [];

  for (let d = startDay; d <= endDay; d++) {
    ['M', 'T', 'N'].forEach((shift, sIdx) => {
      const id = `${userId}-${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}-${shift}`;
      const data = records[id];
      const x = padding.left + ((d - startDay) * 3 + sIdx) * dx + dx/2;

      shiftLabels.push(
        <text key={`l-${id}`} x={x} y={height - padding.bottom + 20} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#94a3b8">
          {shift}
        </text>
      );

      if (data?.sys && data?.dia) {
        const ySys = getY(data.sys);
        const yDia = getY(data.dia);
        bpRects.push(
          <g key={`bp-${id}`}>
             <rect x={x - 4} y={Math.min(ySys, yDia)} width={8} height={Math.max(4, Math.abs(yDia - ySys))} fill="#3b82f6" fillOpacity="0.4" stroke="#2563eb" strokeWidth="1" />
             <line x1={x-7} y1={ySys} x2={x+7} y2={ySys} stroke="#2563eb" strokeWidth="2" />
             <line x1={x-7} y1={yDia} x2={x+7} y2={yDia} stroke="#2563eb" strokeWidth="2" />
             <text x={x} y={ySys - 5} textAnchor="middle" fontSize="7" fontWeight="black" fill="#1e40af">{data.sys}</text>
             <text x={x} y={yDia + 10} textAnchor="middle" fontSize="7" fontWeight="black" fill="#1e40af">{data.dia}</text>
          </g>
        );
      }
      if (data?.hr) {
        const yHr = getY(data.hr);
        hrPoints.push({ x, y: yHr, val: data.hr });
      }
    });
  }

  const hrPath = hrPoints.length > 1 ? hrPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') : '';

  return (
    <div ref={svgRef} className="bg-white p-2 sm:p-4 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 overflow-x-auto sm:overflow-visible">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[600px] sm:min-w-0 h-auto">
        {[40, 70, 100, 130, 160, 190, 220, 250].map(v => (
          <g key={v}>
            <line x1={padding.left} y1={getY(v)} x2={width - padding.right} y2={getY(v)} stroke="#f1f5f9" strokeWidth="1" />
            <text x={padding.left - 12} y={getY(v) + 4} textAnchor="end" fontSize="10" fontWeight="bold" fill="#94a3b8">{v}</text>
          </g>
        ))}

        {Array.from({ length: daysCount }).map((_, i) => {
          const xDay = padding.left + (i * 3) * dx;
          return (
            <g key={i}>
              <line x1={xDay} y1={padding.top} x2={xDay} y2={height - padding.bottom} stroke="#f1f5f9" strokeWidth="1.5" />
              <text x={xDay + (1.5 * dx)} y={height - padding.bottom + 45} textAnchor="middle" fontSize="12" fontWeight="black" fill="#1e293b">Día {startDay + i}</text>
            </g>
          );
        })}

        {shiftLabels}
        {bpRects}
        {hrPath && <path d={hrPath} fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinejoin="round" />}
        {hrPoints.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
            <text x={p.x} y={p.y + 12} textAnchor="middle" fontSize="7" fontWeight="black" fill="#b91c1c">{p.val}</text>
          </g>
        ))}

        <g transform={`translate(${padding.left}, 25)`}>
          <rect x="0" y="0" width="12" height="12" fill="#3b82f6" fillOpacity="0.4" stroke="#2563eb" />
          <text x="18" y="10" fontSize="10" fontWeight="black" fill="#475569">Presión Arterial (mmHg)</text>
          <circle cx="170" cy="6" r="4" fill="#ef4444" />
          <line x1="160" y1="6" x2="180" y2="6" stroke="#ef4444" strokeWidth="2" />
          <text x="188" y="10" fontSize="10" fontWeight="black" fill="#475569">Frecuencia Cardíaca (lat/min)</text>
        </g>
      </svg>
    </div>
  );
});

const App = () => {
  const [user, setUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [currentPatientId, setCurrentPatientId] = useState(null);
  const [currentPatient, setCurrentPatient] = useState({ name: '', age: '', gender: 'No especificado', photo: '' });
  const [records, setRecords] = useState({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('profile');
  const [summary, setSummary] = useState(null);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCitasModal, setShowCitasModal] = useState(false);
  const [citasDay, setCitasDay] = useState(null);
  const [citasShift, setCitasShift] = useState(null);
  const [citas, setCitas] = useState([]);
  const [citasMap, setCitasMap] = useState({});
  const [allCitas, setAllCitas] = useState({});
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const chartRefQ1 = useRef(null);
  const chartRefQ2 = useRef(null);
  const fileInputRef = useRef(null);

  const handleAuth = async () => {
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Completa todos los campos');
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      }
    } catch (err) {
      const msgs = {
        'auth/user-not-found': 'Usuario no encontrado',
        'auth/wrong-password': 'Contraseña incorrecta',
        'auth/email-already-in-use': 'El email ya está registrado',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
        'auth/invalid-email': 'Email inválido',
        'auth/invalid-credential': 'Credenciales inválidas',
      };
      setAuthError(msgs[err.code] || 'Error de autenticación');
    }
    setAuthLoading(false);
  };

  const handleGoogleAuth = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      setAuthError(msgs[err.code] || 'Error con Google');
    }
    setAuthLoading(false);
  };

  useEffect(() => {
    let unsubscribe;
    try {
      unsubscribe = onAuthStateChanged(auth, (u) => {
        setUser(u);
        if (u) setLoading(false);
      });
    } catch (err) {
      console.error('Auth init error:', err);
      setLoading(false);
    }
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) {
        setLoading(false);
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (!user) return;

    const uid = user.uid;
    const patientsColRef = collection(db, 'users', uid, 'patients');
    const profileRef = doc(db, 'users', uid, 'profile', 'data');

    let unsubPatients;
    try {
      unsubPatients = onSnapshot(patientsColRef, async (snap) => {
        try {
          const patientsList = [];
          snap.forEach(docSnap => {
            patientsList.push({ id: docSnap.id, ...docSnap.data() });
          });
          setPatients(patientsList);

          if (patientsList.length === 0) {
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists() && profileSnap.data().name) {
              setCurrentPatient(profileSnap.data());
              setCurrentPatientId(uid);
              setView('entry');
            } else {
              setShowNewPatientForm(true);
            }
          } else if (!currentPatientId) {
            setCurrentPatientId(patientsList[0].id);
          }
          setLoading(false);
        } catch (err) {
          console.error('Patient loading error:', err);
          setLoading(false);
        }
      });
    } catch (err) {
      console.error('Snapshot setup error:', err);
      setLoading(false);
    }

    return () => { if (unsubPatients) unsubPatients(); };
  }, [user]);

  useEffect(() => {
    if (!user || !currentPatientId) return;

    const uid = user.uid;
    const patientDocRef = currentPatientId === uid
      ? doc(db, 'users', uid, 'profile', 'data')
      : doc(db, 'users', uid, 'patients', currentPatientId);
    let unsubPatient;
    let unsubRecords;
    let unsubCitas;

    try {
      unsubPatient = onSnapshot(patientDocRef, (snap) => {
        if (snap.exists()) {
          setCurrentPatient(snap.data());
        }
      });

      const recordsColRef = collection(db, 'medical_records');
      const q = query(recordsColRef, where('userId', '==', uid));
      unsubRecords = onSnapshot(q, (snap) => {
        try {
          const data = {};
          snap.forEach(docSnap => {
            data[docSnap.id] = docSnap.data();
          });
          setRecords(data);
          calculateSummary(Object.values(data));
        } catch (err) {
          console.error('Records error:', err);
        }
      });

      const citasColRef = collection(db, 'citas');
      unsubCitas = onSnapshot(citasColRef, (snap) => {
        const map = {};
        const all = {};
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.userId === uid) {
            map[docSnap.id] = (data.appointments || []).some(c => c.specialty || c.notes);
            all[docSnap.id] = data.appointments || [];
          }
        });
        setCitasMap(map);
        setAllCitas(all);
      });
    } catch (err) {
      console.error('Effect setup error:', err);
      setLoading(false);
    }

    return () => {
      if (unsubPatient) unsubPatient();
      if (unsubRecords) unsubRecords();
      if (unsubCitas) unsubCitas();
    };
  }, [user, currentPatientId]);

  const handleCreatePatient = async () => {
    if (!user || !newPatientName.trim()) return;
    const patientsColRef = collection(db, 'users', user.uid, 'patients');
    const newPatientRef = await addDoc(patientsColRef, {
      name: newPatientName.trim(),
      createdAt: Date.now()
    });
    setNewPatientName('');
    setShowNewPatientForm(false);
    setCurrentPatientId(newPatientRef.id);
    setView('profile');
  };

  const handleSelectPatient = (patientId) => {
    setCurrentPatientId(patientId);
    setShowPatientDropdown(false);
  };

  const handleDeletePatient = async () => {
    if (!user || !currentPatientId) return;
    const patientDocRef = doc(db, 'users', user.uid, 'patients', currentPatientId);
    await deleteDoc(patientDocRef);
    setCurrentPatientId(null);
    setShowDeleteConfirm(false);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 800000) {
        alert("Imagen demasiado grande.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setCurrentPatient(prev => ({ ...prev, photo: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const calculateSummary = (dataArray) => {
    const now = new Date().getTime();
    const last7Days = dataArray.filter(r => (now - r.timestamp) / (1000 * 60 * 60 * 24) <= 7);
    if (last7Days.length === 0) return setSummary(null);
    const validBp = last7Days.filter(r => r.sys && r.dia);
    const validHr = last7Days.filter(r => r.hr);
    const avgSys = validBp.reduce((acc, c) => acc + Number(c.sys), 0) / validBp.length || 0;
    const avgDia = validBp.reduce((acc, c) => acc + Number(c.dia), 0) / validBp.length || 0;
    const avgHr = validHr.reduce((acc, c) => acc + Number(c.hr), 0) / validHr.length || 0;
    setSummary({ bp: avgSys ? `${Math.round(avgSys)}/${Math.round(avgDia)}` : '--/--', hr: Math.round(avgHr) || '--' });
  };

  const handleSaveRecord = useCallback(async (day, shift, inputData) => {
    if (!user || !currentPatientId) return;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const recordId = `${currentPatientId}-${dateStr}-${shift}`;
    const docRef = doc(db, 'medical_records', recordId);
    try {
      await setDoc(docRef, {
        ...inputData,
        userId: user.uid,
        day, shift,
        month: currentMonth.getMonth(),
        year: currentMonth.getFullYear(),
        timestamp: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getTime()
      }, { merge: true });
    } catch (err) { console.error(err); }
  }, [user, currentPatientId, currentMonth]);

  const handleSavePatient = async () => {
    if (!user || !currentPatientId) return;
    const patientDocRef = doc(db, 'users', user.uid, 'patients', currentPatientId);
    await setDoc(patientDocRef, currentPatient, { merge: true });
    setView('entry');
  };

  const handleOpenCitas = async (day, shift) => {
    if (!user || !currentPatientId) return;
    setCitasDay(day);
    setCitasShift(shift);
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const citaId = `${currentPatientId}-${dateStr}-${shift}`;
    setCitas(allCitas[citaId] || []);
    setShowCitasModal(true);
  };

  const handleAddCita = async () => {
    if (!user || !currentPatientId || !citasDay || !citasShift) return;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(citasDay).padStart(2, '0')}`;
    const citaId = `${currentPatientId}-${dateStr}-${citasShift}`;
    const citaDocRef = doc(db, 'citas', citaId);
    const newCita = { id: Date.now(), specialty: '', notes: '' };
    const updatedCitas = [...citas, newCita];
    await setDoc(citaDocRef, { appointments: updatedCitas, userId: user.uid }, { merge: true });
    setCitas(updatedCitas);
    setCitasMap(prev => ({ ...prev, [citaId]: true }));
  };

  const handleUpdateCita = async (index, field, value) => {
    if (!user || !currentPatientId || !citasDay || !citasShift) return;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(citasDay).padStart(2, '0')}`;
    const citaId = `${currentPatientId}-${dateStr}-${citasShift}`;
    const citaDocRef = doc(db, 'citas', citaId);
    const updatedCitas = citas.map((c, i) => i === index ? { ...c, [field]: value } : c);
    await setDoc(citaDocRef, { appointments: updatedCitas, userId: user.uid }, { merge: true });
    setCitas(updatedCitas);
    const hasContent = updatedCitas.some(c => c.specialty || c.notes);
    setCitasMap(prev => ({ ...prev, [citaId]: hasContent }));
  };

  const handleDeleteCita = async (index) => {
    if (!user || !currentPatientId || !citasDay || !citasShift) return;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(citasDay).padStart(2, '0')}`;
    const citaId = `${currentPatientId}-${dateStr}-${citasShift}`;
    const citaDocRef = doc(db, 'citas', citaId);
    const updatedCitas = citas.filter((_, i) => i !== index);
    await setDoc(citaDocRef, { appointments: updatedCitas, userId: user.uid }, { merge: true });
    setCitas(updatedCitas);
    const hasContent = updatedCitas.some(c => c.specialty || c.notes);
    setCitasMap(prev => ({ ...prev, [citaId]: hasContent }));
  };

  const exportToPDF = async () => {
    try {
      const pdf = new jsPDF('l', 'mm', 'a4');
      const monthStr = currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase();

      const capture = (ref, title) => {
        return new Promise((resolve) => {
          const svgEl = ref.current?.querySelector('svg');
          if (!svgEl) { resolve(); return; }
          const scale = 4;
          const svgWidth = 800;
          const svgHeight = 400;
          const svgData = new XMLSerializer().serializeToString(svgEl);
          const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(svgBlob);
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = svgWidth * scale;
            canvas.height = svgHeight * scale;
            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, svgWidth, svgHeight);
            ctx.drawImage(img, 0, 0, svgWidth, svgHeight);
            const imgData = canvas.toDataURL('image/png');
            pdf.setFontSize(18);
            pdf.setTextColor(30, 64, 175);
            pdf.text("REPORTE CLÍNICO DE SIGNOS VITALES", 148, 15, { align: 'center' });
            pdf.setDrawColor(226, 232, 240);
            pdf.line(15, 20, 282, 20);
            pdf.setFontSize(11);
            pdf.setTextColor(71, 85, 105);
            pdf.text(`PACIENTE: ${currentPatient.name.toUpperCase()}`, 15, 28);
            pdf.text(`EDAD: ${currentPatient.age} AÑOS | SEXO: ${currentPatient.gender.toUpperCase()}`, 15, 34);
            pdf.setFontSize(13);
            pdf.setTextColor(15, 23, 42);
            pdf.text(`${title} - ${monthStr}`, 148, 45, { align: 'center' });
            const pdfWidth = 267;
            const pdfHeight = (svgHeight * pdfWidth) / svgWidth;
            pdf.addImage(imgData, 'PNG', 15, 55, pdfWidth, pdfHeight);
            pdf.setFontSize(9);
            pdf.text("Nurse Flow Medical Analytics", 148, 195, { align: 'center' });
            URL.revokeObjectURL(url);
            resolve();
          };
          img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
          img.src = url;
        });
      };

      await capture(chartRefQ1, "1ra QUINCENA (DÍAS 1-15)");
      pdf.addPage();
      await capture(chartRefQ2, "2da QUINCENA (DÍA 16 - FIN)");
      pdf.save(`Reporte_${currentPatient.name}_${monthStr.replace(/\s/g, '_')}.pdf`);
    } catch (err) { console.error(err); }
  };

  const monthRange = useMemo(() => {
    const start = new Date(2025, 7, 1);
    const months = [];
    let current = new Date(start);
    while (current <= new Date()) {
      months.push(new Date(current));
      current.setMonth(current.getMonth() + 1);
    }
    return months.reverse();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
      <Activity className="w-16 h-16 text-blue-600 animate-pulse" />
      <p className="mt-4 font-black text-slate-400 uppercase tracking-widest">Sincronizando Nurse Flow...</p>
    </div>
  );

  if (!user) return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-xl p-6 sm:p-10 max-w-md w-full border">
        <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
          <div className="bg-blue-600 p-2 sm:p-3 rounded-lg sm:rounded-xl"><Activity className="text-white w-5 h-5 sm:w-6 sm:h-6" /></div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Nurse Flow</h2>
            <p className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase">Accede a tu cuenta</p>
          </div>
        </div>
        <div className="space-y-3 sm:space-y-4">
          <input
            type="email"
            className="w-full border-2 border-slate-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500 text-sm sm:text-base"
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
            placeholder="Email"
            onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
          />
          <input
            type="password"
            className="w-full border-2 border-slate-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500 text-sm sm:text-base"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            placeholder="Contraseña"
            onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
          />
          {authError && <p className="text-red-500 text-xs sm:text-sm font-bold">{authError}</p>}
          <button
            onClick={handleAuth}
            disabled={authLoading}
            className="w-full bg-blue-600 text-white py-3 sm:py-4 rounded-xl sm:rounded-[2rem] font-black uppercase shadow-xl hover:bg-blue-700 transition-all disabled:opacity-50 text-sm sm:text-base"
          >
            {authLoading ? 'Cargando...' : authMode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </button>
          <div className="relative flex items-center justify-center my-2">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 sm:px-4 text-[10px] sm:text-xs font-bold text-slate-400 absolute">o</span>
          </div>
          <button
            onClick={handleGoogleAuth}
            disabled={authLoading}
            className="w-full bg-white border-2 border-slate-100 text-slate-700 py-3 sm:py-4 rounded-xl sm:rounded-[2rem] font-black uppercase shadow-xl hover:bg-slate-50 transition-all disabled:opacity-50 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continuar con Google
          </button>
        </div>
        <div className="mt-4 sm:mt-6 text-center">
          <button
            onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            {authMode === 'login' ? '¿No tienes cuenta? Crea una' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );

  if (showNewPatientForm) return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] shadow-xl p-10 max-w-md w-full border">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 p-3 rounded-xl"><Users className="text-white w-6 h-6" /></div>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight">Nuevo Paciente</h2>
            <p className="text-xs text-slate-400 font-bold uppercase">Agrega un perfil de paciente</p>
          </div>
        </div>
        <div className="space-y-6">
          <input
            type="text"
            className="w-full border-2 border-slate-100 rounded-2xl p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500"
            value={newPatientName}
            onChange={(e) => setNewPatientName(e.target.value)}
            placeholder="Nombre del paciente"
            onKeyDown={(e) => e.key === 'Enter' && handleCreatePatient()}
          />
          <button
            onClick={handleCreatePatient}
            disabled={!newPatientName.trim()}
            className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black uppercase shadow-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Crear Paciente
          </button>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="w-full mt-4 text-red-500 py-2 text-sm font-bold hover:text-red-600 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  const daysInMonth = getDaysInMonth(currentMonth);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12">
      <header className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-2 sm:px-4 py-2 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg sm:rounded-xl"><Activity className="text-white w-4 h-4 sm:w-6 sm:h-6" /></div>
            <div>
              <h1 className="text-sm sm:text-lg font-black tracking-tighter">NURSE FLOW</h1>
              <p className="text-[8px] sm:text-[10px] text-blue-600 font-black uppercase">Análisis Clínico Pro</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowPatientDropdown(!showPatientDropdown)}
                className="flex items-center gap-1 sm:gap-2 bg-slate-100 px-2 sm:px-4 py-1.5 sm:py-2 rounded-full sm:rounded-[1.5rem] text-[10px] sm:text-xs font-black uppercase hover:bg-slate-200 transition-colors max-w-[120px] sm:max-w-none truncate"
              >
                <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">{currentPatient.name || 'Sin Identidad'}</span>
                <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
              </button>
              {showPatientDropdown && (
                <div className="absolute right-0 top-full mt-2 bg-white rounded-xl sm:rounded-2xl shadow-xl border overflow-hidden w-40 sm:min-w-[200px] z-50">
                  {patients.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPatient(p.id)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-bold hover:bg-slate-50 transition-colors flex items-center justify-between ${p.id === currentPatientId ? 'bg-blue-50 text-blue-600' : ''}`}
                    >
                      <span className="truncate">{p.name}</span>
                      {p.id === currentPatientId && <Activity className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />}
                    </button>
                  ))}
                  <div className="border-t">
                    <button
                      onClick={() => { setShowPatientDropdown(false); setShowNewPatientForm(true); }}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Nuevo Paciente
                    </button>
                  </div>
                </div>
              )}
            </div>

            <nav className="flex bg-slate-100 p-0.5 sm:p-1 rounded-full sm:rounded-[1.5rem] gap-0.5 sm:gap-1">
              {['entry', 'charts', 'citas', 'profile'].map((v) => (
                <button key={v} onClick={() => setView(v)} className={`px-2 sm:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${view === v ? 'bg-white shadow-md text-blue-600' : 'text-slate-400'}`}>
                  {v === 'entry' ? 'Registros' : v === 'charts' ? 'Gráficas' : v === 'citas' ? 'Citas' : 'Perfil'}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-[3rem] p-8 text-white mb-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="flex items-center gap-6 z-10">
            <div className="w-24 h-24 rounded-[2.5rem] border-4 border-white/20 overflow-hidden bg-white/10 flex items-center justify-center relative shadow-2xl">
              {currentPatient.photo ? <img src={currentPatient.photo} className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-white/30" />}
              <button onClick={() => setView('profile')} className="absolute bottom-0 right-0 bg-blue-500 p-1.5 rounded-lg border-2 border-slate-900 shadow-xl"><Camera className="w-3 h-3" /></button>
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight">{currentPatient.name || 'Sin Identidad'}</h2>
              <div className="flex gap-4 mt-2">
                <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5 backdrop-blur-sm">{currentPatient.age || '--'} Años</span>
                <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5 backdrop-blur-sm">{currentPatient.gender}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 z-10">
            {summary && (
              <div className="flex gap-4">
                <div className="bg-white/5 p-4 rounded-[1.5rem] border border-white/10 text-center min-w-[110px] backdrop-blur-md shadow-xl">
                  <p className="text-[10px] uppercase text-blue-300 font-black mb-1">Media PA</p>
                  <p className="text-xl font-black">{summary.bp}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-[1.5rem] border border-white/10 text-center min-w-[110px] backdrop-blur-md shadow-xl">
                  <p className="text-[10px] uppercase text-red-300 font-black mb-1">Media FC</p>
                  <p className="text-xl font-black">{summary.hr}</p>
                </div>
              </div>
            )}
            <button
              onClick={() => { if (confirm('¿Eliminar este paciente?')) handleDeletePatient(); }}
              className="bg-red-600/50 hover:bg-red-600 p-4 rounded-3xl border border-white/10 transition-all flex flex-col items-center justify-center min-w-[80px]"
            >
              <Trash2 className="w-6 h-6 text-red-200" />
              <span className="text-[8px] font-black uppercase mt-1 tracking-widest">Eliminar</span>
            </button>
          </div>
        </div>

        {view === 'profile' && (
          <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] shadow-xl p-10 border">
            <h3 className="text-2xl font-black mb-10 uppercase tracking-tighter flex items-center gap-3"><User className="text-blue-600" /> Ficha del Paciente</h3>
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4 py-8 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                <div className="w-44 h-44 rounded-[3rem] overflow-hidden bg-white border-8 border-white shadow-2xl cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  {currentPatient.photo ? <img src={currentPatient.photo} className="w-full h-full object-cover" /> : <Plus className="w-10 h-10 text-slate-200 m-auto h-full flex items-center justify-center" />}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
              </div>
              <div className="grid gap-6">
                <input type="text" className="w-full border-2 border-slate-50 rounded-2xl p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500" value={currentPatient.name} onChange={(e) => setCurrentPatient({...currentPatient, name: e.target.value})} placeholder="Nombre Completo" />
                <div className="grid grid-cols-2 gap-6">
                  <input type="number" placeholder="Edad" className="border-2 border-slate-50 rounded-2xl p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500" value={currentPatient.age} onChange={(e) => setCurrentPatient({...currentPatient, age: e.target.value})} />
                  <select className="border-2 border-slate-50 rounded-2xl p-4 font-bold bg-slate-50/50 outline-none focus:border-blue-500" value={currentPatient.gender} onChange={(e) => setCurrentPatient({...currentPatient, gender: e.target.value})}>
                    <option value="Masculino">Masculino</option><option value="Femenino">Femenino</option><option value="Otro">Otro</option>
                  </select>
                </div>
              </div>
              <button onClick={handleSavePatient} className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black uppercase shadow-xl hover:bg-blue-700 transition-all active:scale-95">Guardar Expediente</button>
            </div>
          </div>
        )}

        {view === 'entry' && (
          <div className="bg-white rounded-[2rem] sm:rounded-[3rem] shadow-xl overflow-hidden border">
            <div className="p-4 sm:p-8 bg-slate-50 border-b flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
              <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-center sm:text-left">{currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}</h3>
              <div className="flex gap-2">
                <select className="border-2 rounded-[1.5rem] px-4 sm:px-6 py-2 sm:py-3 font-black text-xs uppercase bg-white outline-none focus:border-blue-500" value={currentMonth.toISOString()} onChange={(e) => setCurrentMonth(new Date(e.target.value))}>
                  {monthRange.map(m => <option key={m.toISOString()} value={m.toISOString()}>{m.toLocaleString('es-ES', { month: 'short', year: 'numeric' }).toUpperCase()}</option>)}
                </select>
              </div>
            </div>
            {/* Desktop header - hidden on mobile */}
            <div className="hidden sm:grid sm:grid-cols-6 sm:gap-1 sm:p-5 sm:bg-slate-900 sm:text-[10px] sm:font-black sm:text-slate-400 sm:uppercase sm:tracking-widest">
              <div>Turno / Hora</div><div className="text-center">Sis (mmHg)</div><div className="text-center">Dia (mmHg)</div><div className="text-center">FC (lat/min)</div><div className="text-center">Peso (kg)</div><div className="text-center">Citas</div>
            </div>
            <div className="h-[60vh] sm:h-[55vh] overflow-y-auto custom-scrollbar bg-slate-50/20">
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                return (
                  <div key={day} className="mb-2 sm:mb-4">
                    <div className="bg-white px-4 sm:px-8 py-2 text-[10px] sm:text-[11px] font-black text-blue-600/60 border-y uppercase tracking-widest">Día {day}</div>
                    {['M', 'T', 'N'].map(shift => (
                      <ShiftRow key={`${day}-${shift}`} day={day} shift={shift} initialData={records[`${currentPatientId}-${currentMonth.getFullYear()}-${String(currentMonth.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}-${shift}`] || {}} onSave={handleSaveRecord} onOpenCitas={handleOpenCitas} hasCitas={citasMap[`${currentPatientId}-${currentMonth.getFullYear()}-${String(currentMonth.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}-${shift}`] || false} />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'charts' && (
          <div className="bg-white p-4 sm:p-10 rounded-[2rem] sm:rounded-[3rem] shadow-xl border">
            <div className="flex flex-col sm:flex-row items-center justify-between mb-6 sm:mb-12 gap-4">
              <h3 className="text-xl sm:text-3xl font-black uppercase tracking-tighter text-center sm:text-left">Monitoreo Gráfico</h3>
              <button onClick={exportToPDF} className="bg-red-600 text-white px-6 sm:px-10 py-3 sm:py-4 rounded-[1.5rem] text-[10px] font-black uppercase shadow-xl hover:bg-red-700 transition-all flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"><Printer className="w-4 h-4 sm:w-5 sm:h-5" /> <span className="hidden sm:inline">Exportar Reporte Horizontal (A4)</span><span className="sm:hidden">Exportar PDF</span></button>
            </div>
            <div className="space-y-10 sm:space-y-20">
              <section>
                <h4 className="text-xs sm:text-sm font-black uppercase tracking-widest mb-4 sm:mb-8 text-blue-600">1ra Quincena - {currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()}</h4>
                <ClinicalSVGChart startDay={1} endDay={15} svgRef={chartRefQ1} records={records} userId={currentPatientId} currentMonth={currentMonth} />
              </section>
              <section>
                <h4 className="text-xs sm:text-sm font-black uppercase tracking-widest mb-4 sm:mb-8 text-indigo-600">2da Quincena - {currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()}</h4>
                <ClinicalSVGChart startDay={16} endDay={daysInMonth} svgRef={chartRefQ2} records={records} userId={currentPatientId} currentMonth={currentMonth} />
              </section>
            </div>
          </div>
        )}

        {view === 'citas' && (
          <div className="bg-white rounded-[2rem] sm:rounded-[3rem] shadow-xl overflow-hidden border">
            <div className="p-4 sm:p-8 bg-slate-50 border-b flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
              <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-center sm:text-left">Línea de Tiempo de Citas</h3>
              <select className="border-2 rounded-[1.5rem] px-4 sm:px-6 py-2 sm:py-3 font-black text-xs uppercase bg-white outline-none focus:border-blue-500" value={currentMonth.toISOString()} onChange={(e) => setCurrentMonth(new Date(e.target.value))}>
                {monthRange.map(m => <option key={m.toISOString()} value={m.toISOString()}>{m.toLocaleString('es-ES', { month: 'short', year: 'numeric' }).toUpperCase()}</option>)}
              </select>
            </div>
            <div className="p-4 sm:p-8">
              <div className="relative">
                {Object.keys(citasMap).filter(key => {
                  const parts = key.split('-');
                  const year = parseInt(parts[1]);
                  const month = parseInt(parts[2]) - 1;
                  return year === currentMonth.getFullYear() && month === currentMonth.getMonth() && citasMap[key];
                }).sort((a, b) => {
                  const dateA = new Date(a.split('-').slice(1, 3).join('-'));
                  const dateB = new Date(b.split('-').slice(1, 3).join('-'));
                  return dateA.getTime() - dateB.getTime();
                }).length === 0 ? (
                  <div className="text-center py-12 sm:py-16">
                    <Calendar className="w-12 h-12 sm:w-16 sm:h-16 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold text-base sm:text-lg">No hay citas registradas este mes</p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {Object.keys(citasMap).filter(key => {
                      const parts = key.split('-');
                      const year = parseInt(parts[1]);
                      const month = parseInt(parts[2]) - 1;
                      return year === currentMonth.getFullYear() && month === currentMonth.getMonth() && citasMap[key];
                    }).sort((a, b) => {
                      const dayA = parseInt(a.split('-')[3]);
                      const dayB = parseInt(b.split('-')[3]);
                      return dayA - dayB;
                    }).map((key, idx, arr) => {
                      const parts = key.split('-');
                      const day = parseInt(parts[3]);
                      const shift = parts[4];
                      const shiftLabel = shift === 'M' ? 'Mañana' : shift === 'T' ? 'Tarde' : 'Noche';
                      const isLast = idx === arr.length - 1;
                      return (
                        <div key={key} className="relative pl-6 sm:pl-8 pb-6 sm:pb-8">
                          {!isLast && <div className="absolute left-2.5 sm:left-3 top-3 w-0.5 h-full bg-slate-200 -translate-x-1/2" />}
                          <div className="absolute left-0 top-0 w-5 h-5 sm:w-6 sm:h-6 bg-blue-600 rounded-full flex items-center justify-center">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full" />
                          </div>
                          <div className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border ml-3 sm:ml-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs sm:text-sm font-black text-blue-600">Día {day} — {shiftLabel}</span>
                            </div>
                            <div className="space-y-2">
                              {(allCitas[key] || []).filter(c => c.specialty || c.notes).map((cita, cIdx) => (
                                <div key={cIdx} className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-3 border">
                                  {cita.specialty && (
                                    <p className="text-[10px] sm:text-xs font-black text-slate-700 uppercase mb-1">{cita.specialty}</p>
                                  )}
                                  {cita.notes && (
                                    <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-wrap">{cita.notes}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {showCitasModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-slate-900 p-4 sm:p-6 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="bg-blue-600 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl"><Calendar className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                <div>
                  <h4 className="text-base sm:text-lg font-black uppercase tracking-tight">Citas Médicas</h4>
                  <p className="text-[9px] sm:text-[10px] font-black text-blue-300 uppercase tracking-widest">
                    Día {citasDay} — {citasShift === 'M' ? 'Mañana' : citasShift === 'T' ? 'Tarde' : 'Noche'}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowCitasModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              <div className="space-y-3 sm:space-y-4">
                {citas.length === 0 && (
                  <p className="text-center text-slate-400 py-6 sm:py-8 font-bold">No hay citas registradas</p>
                )}
                {citas.map((cita, index) => (
                  <div key={cita.id} className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border space-y-2 sm:space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase">Cita {index + 1}</span>
                      <button onClick={() => handleDeleteCita(index)} className="text-red-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <div className="relative">
                      <select
                        className="w-full border rounded-lg sm:rounded-xl p-2 sm:p-3 text-xs sm:text-sm font-bold bg-white outline-none focus:border-blue-500"
                        value={cita.specialty || ''}
                        onChange={(e) => handleUpdateCita(index, 'specialty', e.target.value)}
                      >
                        <option value="">Seleccionar especialidad...</option>
                        {SPECIALTIES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cita.specialty && (
                        <span className="bg-blue-100 text-blue-700 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase">{cita.specialty}</span>
                      )}
                    </div>
                    <textarea
                      placeholder="Notas de la cita..."
                      className="w-full border rounded-lg sm:rounded-xl p-2 sm:p-3 text-xs sm:text-sm font-bold bg-white outline-none focus:border-blue-500 resize-none"
                      rows={3}
                      value={cita.notes}
                      onChange={(e) => handleUpdateCita(index, 'notes', e.target.value)}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleAddCita}
                className="w-full mt-3 sm:mt-4 bg-blue-600 text-white py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black uppercase shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" /> Agregar Cita
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center py-16"><div className="flex items-center justify-center gap-3 text-[10px] font-black text-slate-200 uppercase tracking-[0.5em]"><Heart className="w-4 h-4 text-red-500/20" /> Nurse Flow Medical Analytics 2026</div></footer>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 5px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; } input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }`}</style>
    </div>
  );
};

export default App;
