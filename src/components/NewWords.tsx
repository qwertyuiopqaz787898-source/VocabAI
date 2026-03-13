import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import ImportWords from './ImportWords';

export default function NewWords() {
  return (
    <div className="space-y-8">
      <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-10 h-10 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">كلمات جديدة للتعلم</h2>
        <p className="text-slate-500">هذا القسم مخصص للكلمات الجديدة التي ستتعلمها قريباً!</p>
      </div>
      <ImportWords />
    </div>
  );
}
