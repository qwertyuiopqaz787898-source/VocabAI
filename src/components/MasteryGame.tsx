import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, CheckCircle2, Volume2, Loader2, ArrowRight, Trophy, Star, Gamepad2, Type, Zap } from 'lucide-react';
import { Word, Question } from '../utils/curriculumData';
import { sounds } from '../utils/sounds';
import { generateTTS } from '../services/ai';

type GameStage = 'learn' | 'scramble' | 'spell' | 'quiz';

interface MasteryGameProps {
  words: Word[];
  onComplete: (score: number) => void;
  onClose: () => void;
}

const MasteryGame: React.FC<MasteryGameProps> = ({ words, onComplete, onClose }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [stage, setStage] = useState<GameStage>('learn');
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [scrambled, setScrambled] = useState('');
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [totalScore, setTotalScore] = useState(0);

  const word = words[currentWordIndex];

  useEffect(() => {
    if (stage === 'scramble') {
      const w = word.word.toLowerCase();
      let s = w.split('').sort(() => 0.5 - Math.random()).join('');
      while (s === w && w.length > 1) s = w.split('').sort(() => 0.5 - Math.random()).join('');
      setScrambled(s);
      setInput('');
    } else if (stage === 'spell') {
      setInput('');
    } else if (stage === 'quiz') {
      const others = words
        .filter(w => w.word !== word.word)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(w => w.translation);
      setQuizOptions([word.translation, ...others].sort(() => 0.5 - Math.random()));
    }
    setStatus('idle');
  }, [stage, word, words]);

  const playAudio = async () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      const url = await generateTTS(word.word);
      if (url) {
        const audio = new Audio(url);
        audio.onended = () => setIsPlayingAudio(false);
        await audio.play();
      } else setIsPlayingAudio(false);
    } catch { setIsPlayingAudio(false); }
  };

  const handleNext = () => {
    if (stage === 'learn') setStage('scramble');
    else if (stage === 'scramble') setStage('spell');
    else if (stage === 'spell') setStage('quiz');
    else {
      if (currentWordIndex < words.length - 1) {
        setCurrentWordIndex(prev => prev + 1);
        setStage('learn');
      } else {
        onComplete(totalScore);
      }
    }
    sounds.swoosh();
  };

  const checkAnswer = (answer: string) => {
    const isCorrect = answer.toLowerCase().trim() === word.word.toLowerCase() || answer === word.translation;
    if (isCorrect) {
      sounds.success();
      setStatus('correct');
      setTotalScore(prev => prev + 10);
      setTimeout(handleNext, 1000);
    } else {
      sounds.error();
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 1000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">إغلاق اللعبة</button>
        <div className="flex flex-col items-end">
          <div className="flex gap-1 mb-2">
            {words.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-500 ${
                  i === currentWordIndex ? 'w-8 bg-indigo-600' : i < currentWordIndex ? 'w-4 bg-emerald-500' : 'w-4 bg-slate-200'
                }`} 
              />
            ))}
          </div>
          <div className="text-xs font-bold text-slate-400">الكلمة {currentWordIndex + 1} من {words.length}</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentWordIndex}-${stage}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-slate-100 text-center relative overflow-hidden"
        >
          {/* Progress within word */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 flex">
            <div className={`h-full bg-indigo-500 transition-all duration-500 ${stage === 'learn' ? 'w-1/4' : stage === 'scramble' ? 'w-2/4' : stage === 'spell' ? 'w-3/4' : 'w-full'}`} />
          </div>

          {stage === 'learn' && (
            <div className="space-y-6">
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Brain className="w-10 h-10 text-indigo-600" />
              </div>
              <h2 className="text-5xl font-black text-slate-800 mb-2">{word.word}</h2>
              <p className="text-2xl font-bold text-indigo-600 mb-8">{word.translation}</p>
              
              <div className="space-y-4 text-right" dir="ltr">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Definition</p>
                  <p className="text-slate-700">{word.definition}</p>
                </div>
                <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                  <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Example</p>
                  <p className="text-indigo-900 italic">"{word.example}"</p>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={playAudio} className="p-5 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors">
                  {isPlayingAudio ? <Loader2 className="w-6 h-6 animate-spin" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <button onClick={handleNext} className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-bold text-xl shadow-lg hover:bg-indigo-700 transition-all">
                  فهمتها، ابدأ التحدي
                </button>
              </div>
            </div>
          )}

          {stage === 'scramble' && (
            <div className="space-y-8">
              <div className="flex items-center justify-center gap-2 text-amber-500 mb-4">
                <Zap className="w-6 h-6" />
                <span className="font-bold">رتب الحروف المبعثرة</span>
              </div>
              <div className="text-5xl font-black text-slate-800 tracking-widest mb-4" dir="ltr">
                {scrambled.toUpperCase()}
              </div>
              <p className="text-xl font-bold text-indigo-600 mb-8">{word.translation}</p>
              
              <input 
                type="text"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkAnswer(input)}
                className={`w-full text-center text-3xl p-5 rounded-2xl border-4 outline-none transition-all ${
                  status === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
                  status === 'wrong' ? 'border-red-500 bg-red-50 text-red-700 animate-shake' :
                  'border-slate-100 focus:border-indigo-500'
                }`}
                dir="ltr"
              />
            </div>
          )}

          {stage === 'spell' && (
            <div className="space-y-8">
              <div className="flex items-center justify-center gap-2 text-emerald-500 mb-4">
                <Type className="w-6 h-6" />
                <span className="font-bold">اسمع واكتب الكلمة</span>
              </div>
              <button onClick={playAudio} className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto hover:scale-110 transition-transform">
                {isPlayingAudio ? <Loader2 className="w-10 h-10 animate-spin" /> : <Volume2 className="w-10 h-10" />}
              </button>
              <p className="text-xl font-bold text-indigo-600 mb-8">{word.translation}</p>
              
              <input 
                type="text"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkAnswer(input)}
                className={`w-full text-center text-3xl p-5 rounded-2xl border-4 outline-none transition-all ${
                  status === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
                  status === 'wrong' ? 'border-red-500 bg-red-50 text-red-700 animate-shake' :
                  'border-slate-100 focus:border-indigo-500'
                }`}
                dir="ltr"
              />
            </div>
          )}

          {stage === 'quiz' && (
            <div className="space-y-8">
              <div className="flex items-center justify-center gap-2 text-purple-500 mb-4">
                <Star className="w-6 h-6" />
                <span className="font-bold">اختر المعنى الصحيح</span>
              </div>
              <h2 className="text-5xl font-black text-slate-800 mb-10" dir="ltr">{word.word}</h2>
              
              <div className="grid grid-cols-1 gap-4">
                {quizOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => checkAnswer(opt)}
                    className={`p-5 rounded-2xl text-xl font-bold border-2 transition-all ${
                      status === 'correct' && opt === word.translation ? 'bg-emerald-50 border-emerald-500 text-emerald-700' :
                      status === 'wrong' && input === opt ? 'bg-red-50 border-red-500 text-red-700' :
                      'bg-white border-slate-100 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default MasteryGame;
