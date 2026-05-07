import { useEffect, useState, useRef, FormEvent } from 'react';
import { 
  collection, query, onSnapshot, orderBy, 
  setDoc, doc, updateDoc, limit, deleteDoc, addDoc, serverTimestamp 
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { db, handleFirestoreError, OperationType, Call, Teacher } from '../lib/firebase';
import { 
  Bell, History, LogOut, Coffee, 
  BookOpen, CheckCircle2, ArrowLeft, KeyRound,
  UserPlus, Users, Trash2, Speaker
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TeacherView() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'monitor' | 'staff'>('monitor');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  
  // New Teacher Form
  const [newName, setNewName] = useState('');
  const [newRoom, setNewRoom] = useState('');
  
  const lastProcessedCallId = useRef<string | null>(null);
  const ACCESS_PASSWORD = '1234';

  // Load Data regardless of local auth for display
  useEffect(() => {
    // Listen to Teachers
    const qT = query(collection(db, 'teachers'), orderBy('name', 'asc'));
    const unsubT = onSnapshot(qT, (sn) => {
      setTeachers(sn.docs.map(d => ({ id: d.id, ...d.data() } as Teacher)));
    });

    // Listen to Calls
    const qC = query(collection(db, 'calls'), orderBy('timestamp', 'desc'), limit(30));
    const unsubC = onSnapshot(qC, (sn) => {
      const data = sn.docs.map(d => ({ id: d.id, ...d.data() } as Call));
      setCalls(data);

      const newestCall = data[0];
      if (newestCall && newestCall.status === 'pending' && newestCall.id !== lastProcessedCallId.current) {
        lastProcessedCallId.current = newestCall.id;
        speak(newestCall.message);
      }
    });

    return () => { unsubT(); unsubC(); };
  }, []);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (password === ACCESS_PASSWORD) {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
      setPassword('');
      setTimeout(() => setAuthError(false), 2000);
    }
  };

  const addTeacher = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await addDoc(collection(db, 'teachers'), {
        name: newName,
        room: newRoom || '교무실',
        status: 'ready'
      });
      setNewName('');
      setNewRoom('');
    } catch (err) { handleFirestoreError(err, OperationType.CREATE, 'teachers'); }
  };

  const deleteTeacher = async (id: string) => {
    if (!confirm('삭제하시겠습니까?')) return;
    try { await deleteDoc(doc(db, 'teachers', id)); }
    catch (err) { handleFirestoreError(err, OperationType.DELETE, `teachers/${id}`); }
  };

  const toggleTeacherStatus = async (teacher: Teacher) => {
    const newStatus = teacher.status === 'ready' ? 'busy' : 'ready';
    try { await updateDoc(doc(db, 'teachers', teacher.id), { status: newStatus }); }
    catch (err) { handleFirestoreError(err, OperationType.UPDATE, `teachers/${teacher.id}`); }
  };

  const acknowledgeCall = async (id: string) => {
    try { await updateDoc(doc(db, 'calls', id), { status: 'received' }); }
    catch (err) { handleFirestoreError(err, OperationType.UPDATE, `calls/${id}`); }
  };

  const removeCallLog = async (id: string) => {
    try { await deleteDoc(doc(db, 'calls', id)); }
    catch (err) { handleFirestoreError(err, OperationType.DELETE, `calls/${id}`); }
  };

  // Login Screen
  if (!isAuthenticated) return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full">
        <button onClick={() => navigate('/')} className="mb-6 flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors text-sm font-medium">
          <ArrowLeft size={16} /> 홈으로 가기
        </button>
        <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <KeyRound size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">관리자 로그인</h1>
          <p className="text-slate-500 text-sm mb-8">비밀번호를 입력하여 접속하세요.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full py-4 text-center text-2xl tracking-[0.5em] bg-slate-50 border-2 rounded-2xl outline-none transition-all ${authError ? 'border-red-500' : 'border-slate-100 focus:border-blue-500'}`}
              autoFocus
            />
            <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all">접속하기</button>
          </form>
          <p className="mt-6 text-[10px] text-slate-300 uppercase tracking-widest">초기 비밀번호: 1234</p>
        </div>
      </motion.div>
    </div>
  );

  // Dashboard
  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col">
      <nav className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between fixed top-0 left-0 right-0 z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="p-2 text-slate-400 hover:text-slate-800 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <span className="font-bold text-lg tracking-tight">선생님 관리 시스템</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setActiveTab('monitor')} className={`px-4 py-2 rounded-xl text-sm font-bold ${activeTab === 'monitor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-100'}`}>모니터링</button>
          <button onClick={() => setActiveTab('staff')} className={`px-4 py-2 rounded-xl text-sm font-bold ${activeTab === 'staff' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-100'}`}>선생님 추가</button>
          <button onClick={() => setIsAuthenticated(false)} className="ml-4 p-2 text-slate-300 hover:text-red-500"><LogOut size={18} /></button>
        </div>
      </nav>

      <main className="mt-20 max-w-5xl mx-auto w-full p-8 flex-1">
        {activeTab === 'monitor' ? (
          <div className="grid grid-cols-1 gap-8">
            <div className="flex justify-between items-end">
              <h1 className="text-2xl font-light text-slate-800">실시간 호출 로그</h1>
              <div className="text-xs uppercase tracking-widest font-bold text-blue-600 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-ping"></span>
                System Active
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 min-h-[400px] shadow-sm">
              <AnimatePresence initial={false}>
                {calls.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 py-20">
                    <Bell size={48} className="opacity-10 mb-4" />
                    <p>현재 호출 기록이 없습니다.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {calls.map(call => (
                      <motion.div key={call.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-5 rounded-2xl border flex items-center justify-between ${call.status === 'pending' ? 'bg-red-50 border-red-200 ring-2 ring-red-100 shadow-md' : 'bg-slate-50 border-slate-200 opacity-60'}`}>
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl ${call.status === 'pending' ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 text-slate-400'}`}>
                            <Speaker size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">
                              {teachers.find(t => t.id === call.teacherId)?.name || '데이터 없음'} 선생님 호출
                            </p>
                            <p className="text-xs text-slate-400">{call.timestamp?.toDate().toLocaleTimeString()} · 외부 학생 호출</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {call.status === 'pending' ? (
                            <button onClick={() => acknowledgeCall(call.id)} className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors">확인 완료</button>
                          ) : (
                            <button onClick={() => removeCallLog(call.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16} /></button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h1 className="text-2xl font-light text-slate-800">선생님 등록</h1>
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <form onSubmit={addTeacher} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">성함</label>
                    <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="예: 김철수" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-500 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">과목 / 장소</label>
                    <input value={newRoom} onChange={e => setNewRoom(e.target.value)} placeholder="예: 수학 / 2층 교무실" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-500 transition-all" />
                  </div>
                  <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2"><UserPlus size={18} /> 추가하기</button>
                </form>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-2xl font-light text-slate-800 italic">등록된 목록 ({teachers.length}명)</h1>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-h-[500px] overflow-y-auto">
                {teachers.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors border-b border-slate-100 last:border-0 group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400">{t.name.charAt(0)}</div>
                      <div>
                        <p className="font-bold text-slate-800">{t.name} 선생님</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase">{t.room}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleTeacherStatus(t)} className={`px-3 py-1 rounded-full text-[10px] font-bold ${t.status === 'ready' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {t.status === 'ready' ? 'READY' : 'BUSY'}
                      </button>
                      <button onClick={() => deleteTeacher(t.id)} className="p-2 text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all leading-none"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Voice Notification Toast */}
      <AnimatePresence>
        {calls.some(c => c.status === 'pending') && (
          <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 100, opacity: 0 }} className="fixed bottom-8 right-8 w-80 bg-white border-l-4 border-l-red-600 shadow-2xl rounded-2xl p-6 z-50">
            <div className="flex items-start gap-4">
              <Speaker className="text-red-600 animate-pulse" />
              <div>
                <p className="text-xs font-bold text-red-600 uppercase mb-1">Incoming Call</p>
                <p className="text-sm font-bold text-slate-800">"{teachers.find(t => t.id === calls.find(c => c.status === 'pending')?.teacherId)?.name} 선생님 호출!"</p>
                <p className="text-xs text-slate-400 mt-1 italic">학생이 밖에서 기다리고 있습니다.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
