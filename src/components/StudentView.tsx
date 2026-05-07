import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, Teacher } from '../lib/firebase';
import { User, PhoneCall, CheckCircle2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function StudentView() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [callingId, setCallingId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'teachers'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Teacher));
      setTeachers(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'teachers');
    });

    return () => unsubscribe();
  }, []);

  const callTeacher = async (teacher: Teacher) => {
    if (callingId) return;
    setCallingId(teacher.id);

    try {
      await addDoc(collection(db, 'calls'), {
        teacherId: teacher.id,
        timestamp: serverTimestamp(),
        message: `${teacher.name} 선생님, 학생이 호출합니다.`,
        status: 'pending'
      });
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'calls');
    } finally {
      setCallingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col p-8">
      {/* Header Navigation */}
      <nav className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 fixed top-0 left-0 right-0 z-40">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-tight">StaffCall Realtime</span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full border border-green-200 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Connected
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto w-full mt-24 space-y-10">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Student Portal</h2>
          <h1 className="text-3xl font-light text-slate-800 tracking-tight">Select a Teacher to Call</h1>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : teachers.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center text-slate-400">
            등록된 선생님이 없습니다.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {teachers.map((teacher) => (
                <motion.button
                  disabled={callingId === teacher.id}
                  onClick={() => callTeacher(teacher)}
                  layout
                  key={teacher.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-8 rounded-3xl bg-white border-2 border-slate-100 hover:border-blue-500 hover:shadow-xl transition-all text-left flex flex-col group relative overflow-hidden ${
                    callingId === teacher.id ? 'opacity-50 cursor-wait' : ''
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center text-xl font-bold transition-colors ${
                    teacher.status === 'ready' 
                      ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white' 
                      : 'bg-slate-50 text-slate-400 group-hover:bg-slate-400 group-hover:text-white'
                  }`}>
                    {teacher.name.charAt(0)}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-800">{teacher.name} 선생님</h3>
                    <p className="text-sm text-slate-500 mt-1">{teacher.room || '교사 집무실'}</p>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${
                      teacher.status === 'ready' ? 'text-green-600' : 'text-amber-600'
                    }`}>
                      {teacher.status === 'ready' ? '상담 가능' : '용무 중'}
                    </span>
                    <PhoneCall size={18} className="text-slate-200 group-hover:text-blue-500 transition-colors" />
                  </div>

                  {callingId === teacher.id && (
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-blue-500/10">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                  )}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}

        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 leading-relaxed max-w-2xl">
          <p className="font-bold mb-1">사용 안내</p>
          * 선생님의 이름을 클릭하면 즉시 호출 알림이 전달됩니다. 별도의 로그인이 필요하지 않습니다.
        </div>
      </div>

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl z-50"
          >
            <CheckCircle2 className="text-green-400" size={20} />
            <span className="font-medium">호출이 완료되었습니다. 잠시 기다려 주세요.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
