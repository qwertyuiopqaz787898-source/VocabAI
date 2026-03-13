import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Sparkles, Volume2, Loader2, CheckCircle2, XCircle, BrainCircuit, Type, Zap, Star } from 'lucide-react';
import { getWordDetails, generateTTS, generateWordImage } from '../services/ai';
import { sounds } from '../utils/sounds';

export default function WordLab({ initialWord }: { initialWord?: string }) {
  const [word, setWord] = useState(initialWord || '');
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [wordData, setWordData] = useState<any>(null);
  const [wordImage, setWordImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [masteryStep, setMasteryStep] = useState<'info' | 'scramble' | 'spell' | 'done'>('info');
  const [scrambled, setScrambled] = useState('');
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [masteredWords, setMasteredWords] = useState<any[]>([]);
  const [masteredSearchQuery, setMasteredSearchQuery] = useState('');
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!word.trim()) return;
    setLoading(true);
    setError('');
    setWordData(null);
    setWordImage(null);
    setMasteryStep('info');
    
    try {
      const data = await getWordDetails(word, "General vocabulary learning");
      if (data && data.arabicMeaning) {
        setWordData({
          word: word.trim(),
          meaning: data.arabicMeaning,
          definition: data.englishDefinition,
          example: data.example || "No example provided.",
          partOfSpeech: data.partOfSpeech || "noun"
        });
        sounds.pop();
 
        // Generate image
        setImageLoading(true);
        const imageUrl = await generateWordImage(word.trim(), data.arabicMeaning);
        setWordImage(imageUrl);
        setImageLoading(false);
      } else {
        setError('مش قادر ألاقي معلومات عن الكلمة دي، جرب كلمة تانية.');
      }
    } catch (err) {
      setError('حصلت مشكلة وأنا بدور، جرب تاني كمان شوية.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('my_mastered_words');
    if (saved) setMasteredWords(JSON.parse(saved));
    
    if (initialWord) {
      handleSearch();
    }
  }, [initialWord]);

  const playAudio = async () => {
    if (!wordData) return;
    try {
      const url = await generateTTS(wordData.word);
      if (url) {
        new Audio(url).play();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const playMasteredWordAudio = async (e: any, wordText: string) => {
    e.stopPropagation();
    setPlayingWordId(wordText);
    try {
      const url = await generateTTS(wordText);
      if (url) {
        new Audio(url).play();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPlayingWordId(null);
    }
  };

  const startMastery = () => {
    const w = wordData.word.toLowerCase();
    let s = w.split('').sort(() => 0.5 - Math.random()).join('');
    while (s === w && w.length > 1) {
      s = w.split('').sort(() => 0.5 - Math.random()).join('');
    }
    setScrambled(s);
    setUserInput('');
    setFeedback('idle');
    setMasteryStep('scramble');
    sounds.tap();
  };

  const checkScramble = () => {
    if (userInput.toLowerCase().trim() === wordData.word.toLowerCase()) {
      setFeedback('correct');
      sounds.success();
      setTimeout(() => {
        setMasteryStep('spell');
        setUserInput('');
        setFeedback('idle');
      }, 1500);
    } else {
      setFeedback('wrong');
      sounds.error();
      setTimeout(() => setFeedback('idle'), 1500);
    }
  };

  const checkSpelling = () => {
    if (userInput.toLowerCase().trim() === wordData.word.toLowerCase()) {
      setFeedback('correct');
      sounds.success();
      setTimeout(() => {
        setMasteryStep('done');
        // Save to local storage "My Words"
        const saved = localStorage.getItem('my_mastered_words');
        const words = saved ? JSON.parse(saved) : [];
        if (!words.find((w: any) => w.word === wordData.word)) {
          const newList = [{ ...wordData, imageUrl: wordImage }, ...words];
          localStorage.setItem('my_mastered_words', JSON.stringify(newList));
          setMasteredWords(newList);
        }
      }, 1500);
    } else {
      setFeedback('wrong');
      sounds.error();
      setTimeout(() => setFeedback('idle'), 1500);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          مختبر الكلمات الذكي <Sparkles className="w-6 h-6 text-amber-500" />
        </h2>
        
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <input 
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="اكتب أي كلمة إنجليزية هنا..."
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none transition-all text-lg"
              dir="ltr"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
          </div>
          <button 
            onClick={handleSearch}
            disabled={loading || !word.trim()}
            className="bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'بحث'}
          </button>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-center font-medium">
            {error}
          </motion.p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {wordData && (
          <motion.div
            key="word-result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            {masteryStep === 'info' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-4xl font-black text-indigo-600 mb-1" dir="ltr">{wordData.word}</h3>
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{wordData.partOfSpeech}</span>
                  </div>
                  <button 
                    onClick={playAudio}
                    className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center hover:bg-indigo-100 transition-colors"
                  >
                    <Volume2 className="w-8 h-8" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-xs text-slate-400 uppercase font-bold mb-1">المعنى بالعربي</p>
                      <p className="text-xl font-bold text-slate-800">{wordData.meaning}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-xs text-slate-400 uppercase font-bold mb-1">التعريف بالإنجليزية</p>
                      <p className="text-slate-600 leading-relaxed" dir="ltr">{wordData.definition}</p>
                    </div>
                  </div>
                  
                  <div className="relative aspect-square bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
                    {imageLoading ? (
                      <div className="text-center space-y-2">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mx-auto" />
                        <p className="text-xs text-slate-400 font-bold">برسم لك صورة للكلمة...</p>
                      </div>
                    ) : wordImage ? (
                      <img 
                        src={wordImage} 
                        alt={wordData.word} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="text-center p-4">
                        <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">صورة تخيلية للكلمة</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                  <p className="text-xs text-amber-600 uppercase font-bold mb-1">مثال توضيحي</p>
                  <p className="text-slate-700 italic" dir="ltr">"{wordData.example}"</p>
                </div>

                <button 
                  onClick={startMastery}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                >
                  <BrainCircuit className="w-6 h-6" /> ابدأ إتقان الكلمة دي
                </button>
              </div>
            )}

            {masteryStep === 'scramble' && (
              <div className="text-center space-y-6">
                <div className="flex items-center justify-center gap-2 text-indigo-600 mb-4">
                  <Zap className="w-6 h-6" />
                  <span className="font-bold">المرحلة 1: رتب الحروف</span>
                </div>
                <div className="text-5xl font-black text-slate-800 tracking-widest mb-8" dir="ltr">
                  {scrambled.toUpperCase()}
                </div>
                <input 
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && checkScramble()}
                  placeholder="رتب الحروف هنا..."
                  className={`w-full text-center text-2xl p-4 rounded-2xl border-2 outline-none transition-all ${
                    feedback === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
                    feedback === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
                    'border-slate-100 focus:border-indigo-500 bg-slate-50'
                  }`}
                  dir="ltr"
                  autoFocus
                />
                <button 
                  onClick={checkScramble}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg"
                >
                  تأكيد
                </button>
              </div>
            )}

            {masteryStep === 'spell' && (
              <div className="text-center space-y-6">
                <div className="flex items-center justify-center gap-2 text-indigo-600 mb-4">
                  <Type className="w-6 h-6" />
                  <span className="font-bold">المرحلة 2: تحدي الإملاء</span>
                </div>
                <button 
                  onClick={playAudio}
                  className="w-24 h-24 mx-auto bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-colors mb-4"
                >
                  <Volume2 className="w-10 h-10" />
                </button>
                <p className="text-slate-500">اسمع الكلمة واكتبها صح</p>
                <input 
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
                  placeholder="اكتب الكلمة هنا..."
                  className={`w-full text-center text-2xl p-4 rounded-2xl border-2 outline-none transition-all ${
                    feedback === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
                    feedback === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
                    'border-slate-100 focus:border-indigo-500 bg-slate-50'
                  }`}
                  dir="ltr"
                  autoFocus
                />
                <button 
                  onClick={checkSpelling}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg"
                >
                  تأكيد
                </button>
              </div>
            )}

            {masteryStep === 'done' && (
              <div className="text-center space-y-6 py-10">
                <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-16 h-16" />
                </div>
                <h3 className="text-3xl font-bold text-slate-800">مبروك! أتقنت الكلمة</h3>
                <p className="text-slate-500 text-lg">الكلمة "{wordData.word}" اتضافت لمجموعة كلماتك المميزة.</p>
                <button 
                  onClick={() => {
                    setWordData(null);
                    setWord('');
                    setMasteryStep('info');
                    sounds.tap();
                  }}
                  className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all"
                >
                  كلمة تانية؟
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {masteredWords.length > 0 && masteryStep === 'info' && !wordData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              كلمات أتقنتها سابقاً <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </h3>
            <div className="relative flex-1 max-w-xs">
              <input 
                type="text"
                value={masteredSearchQuery}
                onChange={(e) => setMasteredSearchQuery(e.target.value)}
                placeholder="بحث في كلماتك..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all text-sm"
                dir="rtl"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {masteredWords
              .filter(w => 
                w.word.toLowerCase().includes(masteredSearchQuery.toLowerCase()) || 
                w.meaning.includes(masteredSearchQuery)
              )
              .map((w, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setWordData(w);
                    setWord(w.word);
                    setWordImage(w.imageUrl || null);
                    sounds.pop();
                  }}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="text-right flex-1">
                    <p className="font-bold text-indigo-600 group-hover:scale-105 transition-transform origin-right" dir="ltr">{w.word}</p>
                    <p className="text-sm text-slate-500">{w.meaning}</p>
                  </div>
                  <button
                    onClick={(e) => playMasteredWordAudio(e, w.word)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-full transition-colors shrink-0 ml-2"
                  >
                    {playingWordId === w.word ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                </div>
              ))}
            {masteredWords.filter(w => 
                w.word.toLowerCase().includes(masteredSearchQuery.toLowerCase()) || 
                w.meaning.includes(masteredSearchQuery)
              ).length === 0 && (
              <p className="col-span-full text-center text-slate-400 py-4 italic">لم يتم العثور على كلمات تطابق بحثك.</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
