import { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Upload, Plus } from 'lucide-react';

export default function ImportWords() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImport = async () => {
    if (!auth.currentUser || !text.trim()) return;
    setLoading(true);
    
    const words = text.split('\n').filter(line => line.trim() !== '');
    const userId = auth.currentUser.uid;
    const customWordsRef = collection(db, 'users', userId, 'customWords');

    for (const line of words) {
      const [word, meaning] = line.split(',').map(s => s.trim());
      if (word && meaning) {
        await addDoc(customWordsRef, {
          userId,
          word,
          meaning,
          createdAt: Date.now()
        });
      }
    }
    
    setText('');
    setLoading(false);
    alert('تم استيراد الكلمات بنجاح!');
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5 text-indigo-500" /> استيراد كلماتك الخاصة
      </h2>
      <p className="text-slate-500 mb-4 text-sm">
        اكتب الكلمات ومعانيها مفصولة بفاصلة، كل كلمة في سطر. مثال:<br/>
        apple, تفاحة<br/>
        book, كتاب
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full h-40 p-4 rounded-xl border border-slate-200 mb-4 focus:border-indigo-500 outline-none"
        placeholder="apple, تفاحة"
      />
      <button
        onClick={handleImport}
        disabled={loading}
        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
      >
        {loading ? 'جاري الاستيراد...' : <><Plus className="w-5 h-5" /> استيراد الكلمات</>}
      </button>
    </div>
  );
}
