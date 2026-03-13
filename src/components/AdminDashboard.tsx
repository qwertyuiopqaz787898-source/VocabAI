import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, limit, deleteDoc, doc, updateDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Users, BookOpen, Trash2, Settings, Shield, BarChart3, Globe, MessageSquare, Mic, Loader2 } from 'lucide-react';
import { generateTTS, extractPassageVocabulary, generateWordImage } from '../services/ai';
import { curriculumData } from '../utils/curriculumData';
import { PASSAGES } from './Passages';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWords: 0,
    totalPassages: 0
  });
  const [passageVocab, setPassageVocab] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingAudio, setGeneratingAudio] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0, status: '' });
  const [config, setConfig] = useState({
    appName: 'VocabAI',
    maintenanceMode: false,
    welcomeMessage: 'أهلاً بك في رحلة تعلم اللغة الإنجليزية!'
  });

  const isAdmin = user?.email === 'qwertyuiopqaz787898@gmail.com';

  useEffect(() => {
    if (!isAdmin) return;

    // Fetch passage vocabulary
    const q = query(collection(db, 'passageVocabulary'), orderBy('createdAt', 'desc'));
    const unsubscribeWords = onSnapshot(q, (snapshot) => {
      const words = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPassageVocab(words);
      setStats(prev => ({ ...prev, totalWords: words.length }));
      setLoading(false);
    });

    // Fetch config
    const unsubscribeConfig = onSnapshot(doc(db, 'config', 'global'), (snapshot) => {
      if (snapshot.exists()) {
        setConfig(snapshot.data() as any);
      }
    });

    // Fetch total users
    const fetchUsers = async () => {
      const usersSnap = await getDocs(collection(db, 'users'));
      setStats(prev => ({ ...prev, totalUsers: usersSnap.size }));
    };
    fetchUsers();

    return () => {
      unsubscribeWords();
      unsubscribeConfig();
    };
  }, [isAdmin]);

  const handleSaveConfig = async () => {
    try {
      await setDoc(doc(db, 'config', 'global'), {
        ...config,
        updatedAt: Date.now()
      });
      alert('تم حفظ الإعدادات بنجاح!');
    } catch (err) {
      console.error(err);
      alert('فشل حفظ الإعدادات.');
    }
  };

  const handleGenerateAllAudio = async () => {
    if (!window.confirm('هل أنت متأكد؟ هذه العملية قد تستغرق وقتاً طويلاً وتستهلك موارد الذكاء الاصطناعي.')) return;
    
    setGeneratingAudio(true);
    
    // Collect all texts
    const textsToGenerate = new Set<string>();
    
    // 1. Curriculum Words
    Object.values(curriculumData).forEach(unit => {
      unit.part1.words.forEach(w => textsToGenerate.add(w.word));
      unit.part2.words.forEach(w => textsToGenerate.add(w.word));
    });
    
    // 2. Passages (Sentences)
    PASSAGES.forEach(p => {
      // Split passage into sentences to avoid huge payloads
      const sentences = p.text.match(/[^.!?]+[.!?]+/g) || [p.text];
      sentences.forEach(s => textsToGenerate.add(s.trim()));
    });
    
    const total = textsToGenerate.size;
    let current = 0;
    
    setGenerationProgress({ current, total, status: 'جاري تحضير الكلمات والجمل...' });
    
    // Process in small batches to avoid rate limits
    const textsArray = Array.from(textsToGenerate);
    const batchSize = 5;
    
    for (let i = 0; i < textsArray.length; i += batchSize) {
      const batch = textsArray.slice(i, i + batchSize);
      setGenerationProgress({ current: i, total, status: `جاري توليد الصوتيات (${i} من ${total})...` });
      
      await Promise.all(batch.map(async (text) => {
        if (text) {
          await generateTTS(text);
        }
      }));
      
      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setGenerationProgress({ current: total, total, status: 'تم الانتهاء بنجاح!' });
    setTimeout(() => setGeneratingAudio(false), 3000);
  };

  const handleGeneratePassageVocab = async () => {
    if (!window.confirm('هل أنت متأكد؟ سيتم استخراج الكلمات وتوليد الصور والصوتيات لجميع القطع.')) return;
    
    setGeneratingAudio(true);
    const total = PASSAGES.length;
    let current = 0;
    
    for (const passage of PASSAGES) {
      setGenerationProgress({ current, total, status: `جاري معالجة القطعة: ${passage.title}...` });
      
      // Check if we already extracted words for this passage
      const q = query(collection(db, 'passageVocabulary'));
      const existingDocs = await getDocs(q);
      const existingPassageWords = existingDocs.docs
        .map(d => d.data())
        .filter(d => d.passageId === passage.id);
      
      let words = [];
      if (existingPassageWords.length === 0) {
        words = await extractPassageVocabulary(passage.text);
        
        // Save each word to passageVocabulary
        for (const w of words) {
          const wordId = w.word.toLowerCase().replace(/[^a-z0-9]/g, '_');
          await setDoc(doc(db, 'passageVocabulary', `${passage.id}_${wordId}`), {
            word: w.word,
            meaning: w.meaning,
            example: w.example,
            passageId: passage.id,
            addedBy: user?.uid || 'admin',
            createdAt: Date.now()
          });
        }
      } else {
        words = existingPassageWords;
      }
      
      // Generate audio and images for each word
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        setGenerationProgress({ current, total, status: `توليد وسائط كلمة (${w.word}) للقطعة: ${passage.title}...` });
        await generateTTS(w.word);
        await generateWordImage(w.word, w.meaning);
      }
      
      current++;
    }
    
    setGenerationProgress({ current: total, total, status: 'تم الانتهاء من قواميس القطع بنجاح!' });
    setTimeout(() => setGeneratingAudio(false), 3000);
  };

  const handleDeleteWord = async (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الكلمة؟')) {
      try {
        await deleteDoc(doc(db, 'passageVocabulary', id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Shield className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800">غير مسموح بالدخول</h2>
        <p className="text-slate-500">هذه الصفحة مخصصة للمسؤولين فقط.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            لوحة التحكم <Shield className="w-8 h-8 text-indigo-600" />
          </h1>
          <p className="text-slate-500">إدارة الموقع ومتابعة الأداء</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="إجمالي المستخدمين" 
          value={stats.totalUsers} 
          icon={<Users className="w-6 h-6 text-blue-500" />} 
          color="bg-blue-50" 
        />
        <StatCard 
          title="الكلمات المشتركة" 
          value={stats.totalWords} 
          icon={<Globe className="w-6 h-6 text-emerald-500" />} 
          color="bg-emerald-50" 
        />
        <StatCard 
          title="القطع المتاحة" 
          value={12} // Hardcoded for now based on PASSAGES array
          icon={<BookOpen className="w-6 h-6 text-amber-500" />} 
          color="bg-amber-50" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shared Words Management */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-bottom border-slate-50 flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              إدارة كلمات القطع <MessageSquare className="w-5 h-5 text-indigo-500" />
            </h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-bold">الكلمة</th>
                  <th className="p-4 font-bold">المعنى</th>
                  <th className="p-4 font-bold">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {passageVocab.map((word) => (
                  <tr key={word.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-indigo-600" dir="ltr">{word.word}</td>
                    <td className="p-4 text-slate-600">{word.meaning}</td>
                    <td className="p-4">
                      <button 
                        onClick={() => handleDeleteWord(word.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Site Settings */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
            إعدادات الموقع <Settings className="w-5 h-5 text-slate-500" />
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="font-bold text-slate-800">وضع الصيانة</p>
                <p className="text-sm text-slate-500">إغلاق الموقع مؤقتاً للتعديلات</p>
              </div>
              <button 
                onClick={() => setConfig(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
                className={`w-12 h-6 rounded-full relative transition-colors ${config.maintenanceMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <motion.div 
                  animate={{ x: config.maintenanceMode ? 24 : 0 }}
                  className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                />
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">اسم الموقع</label>
              <input 
                type="text" 
                value={config.appName}
                onChange={(e) => setConfig(prev => ({ ...prev, appName: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">رسالة الترحيب</label>
              <textarea 
                rows={3}
                value={config.welcomeMessage}
                onChange={(e) => setConfig(prev => ({ ...prev, welcomeMessage: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
              ></textarea>
            </div>
            <button 
              onClick={handleSaveConfig}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              حفظ الإعدادات
            </button>
          </div>
        </div>

        {/* Pre-generate Audio */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 lg:col-span-2">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
            توليد الصوتيات مسبقاً <Mic className="w-5 h-5 text-indigo-500" />
          </h3>
          <p className="text-slate-500 mb-6">
            قم بتوليد وحفظ جميع الصوتيات (كلمات المنهج، جمل القطع) في قاعدة بيانات الموقع لتكون جاهزة للمستخدمين فوراً بدون انتظار.
          </p>
          
          {generatingAudio ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-indigo-600 font-bold">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{generationProgress.status}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                <div 
                  className="bg-indigo-600 h-full transition-all duration-300"
                  style={{ width: `${(generationProgress.current / (generationProgress.total || 1)) * 100}%` }}
                />
              </div>
              <p className="text-sm text-slate-500 text-left" dir="ltr">
                {generationProgress.current} / {generationProgress.total}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleGenerateAllAudio}
                className="px-6 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-bold hover:bg-indigo-100 transition-colors flex items-center gap-2"
              >
                <Mic className="w-5 h-5" />
                توليد وحفظ جميع الصوتيات
              </button>
              <button 
                onClick={handleGeneratePassageVocab}
                className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-xl font-bold hover:bg-emerald-100 transition-colors flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5" />
                استخراج قواميس القطع
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
