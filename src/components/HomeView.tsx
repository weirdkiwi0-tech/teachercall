import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function HomeView() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center p-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full text-center space-y-12"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-4 text-white">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-4xl font-light tracking-tight text-slate-800">StaffCall Realtime</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">접속 모드 선택</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={() => navigate('/student')}
            className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-xl transition-all group text-left"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <User size={24} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">Student Portal</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">선생님 호출 및 대기</p>
          </button>

          <button
            onClick={() => navigate('/teacher')}
            className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-xl transition-all group text-left"
          >
            <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">Teacher Monitor</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">Incoming Requests</p>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
