import React, { useState, useEffect } from 'react';
import { ChevronDown, BookOpen, GraduationCap, Brain, CheckCircle2, ArrowRight, Play, Trophy, FileText, Headphones, HelpCircle, Gamepad2, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { curriculumData, Unit, Word, Question, CurriculumPart } from '../utils/curriculumData';
import { sounds } from '../utils/sounds';
import MasteryGame from './MasteryGame';

type ViewMode = 'selection' | 'learning' | 'quiz' | 'passage' | 'partTest' | 'unitTest' | 'masteryGame';

const Curriculum = ({ onWordsUpdate, onNavigate }: { onWordsUpdate: (words: any[]) => void, onNavigate: (tab: string) => void }) => {
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [activePart, setActivePart] = useState<'part1' | 'part2' | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('selection');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [quizType, setQuizType] = useState<'mini' | 'full' | 'unit'>('mini');
  const [progress, setProgress] = useState<Record<number, any>>({});

  // Load progress
  useEffect(() => {
    const saved = localStorage.getItem('curriculum_progress');
    if (saved) setProgress(JSON.parse(saved));
  }, []);

  // Save progress
  const updateProgress = (unitId: number, part: 'part1' | 'part2', mastered: boolean) => {
    const newProgress = {
      ...progress,
      [unitId]: {
        ...(progress[unitId] || {}),
        [part]: { completed: mastered }
      }
    };
    setProgress(newProgress);
    localStorage.setItem('curriculum_progress', JSON.stringify(newProgress));
  };

  useEffect(() => {
    if (selectedUnitId && activePart) {
      const unit = curriculumData[selectedUnitId];
      const part = unit[activePart];
      onWordsUpdate(part.words);
    }
  }, [selectedUnitId, activePart, onWordsUpdate]);

  const startLearning = (part: 'part1' | 'part2') => {
    setActivePart(part);
    setViewMode('masteryGame');
    setCurrentWordIndex(0);
    setScore(0);
    sounds.tap();
  };

  const handleMasteryComplete = (gameScore: number) => {
    if (selectedUnitId && activePart) {
      updateProgress(selectedUnitId, activePart, true);
      setScore(gameScore);
      setViewMode('passage'); // Go to passage after mastery game
    }
  };

  const getQuizQuestions = () => {
    if (!selectedUnitId || !activePart) return [];
    const unit = curriculumData[selectedUnitId];
    
    if (quizType === 'unit') return unit.comprehensiveTest;
    
    const part = unit[activePart];
    if (quizType === 'full') return part.questions;
    
    // Mini quiz: 3 random questions from the part
    return [...part.questions].sort(() => 0.5 - Math.random()).slice(0, 3);
  };

  const unit = selectedUnitId ? curriculumData[selectedUnitId] : null;

  const renderSelection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="text-center space-y-4">
        <div className="inline-block p-4 bg-indigo-50 rounded-3xl text-indigo-600 mb-2">
          <GraduationCap className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-black text-slate-900">منهج تالتة ثانوي</h1>
        <p className="text-slate-500 text-lg">اختر الوحدة وابدأ رحلة التعلم التفاعلية</p>
      </div>

      <div className="relative max-w-md mx-auto">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full p-6 bg-white rounded-[2rem] shadow-xl border-2 border-slate-100 flex items-center justify-between group hover:border-indigo-300 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-slate-800">
              {unit ? `Unit ${unit.id}: ${unit.title}` : 'اختر الوحدة'}
            </span>
          </div>
          <ChevronDown className={`w-6 h-6 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 right-0 mt-4 bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden z-50 p-2"
            >
              {Object.values(curriculumData).map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    setSelectedUnitId(u.id);
                    setIsDropdownOpen(false);
                    sounds.tap();
                  }}
                  className="w-full p-5 text-right hover:bg-indigo-50 rounded-2xl transition-colors flex items-center justify-between group"
                >
                  <span className="text-lg font-bold text-slate-700 group-hover:text-indigo-600">Unit {u.id}: {u.title}</span>
                  {progress[u.id]?.part1?.completed && progress[u.id]?.part2?.completed && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  )}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {unit && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => startLearning('part1')}
            className="p-8 bg-white rounded-[2.5rem] shadow-xl border-2 border-slate-100 text-right group hover:border-indigo-300 transition-all relative overflow-hidden"
          >
            {progress[unit.id]?.part1?.completed && (
              <div className="absolute top-4 left-4 text-emerald-500">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            )}
            <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600 w-fit mb-6">
              <Brain className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">{unit.part1.title}</h3>
            <p className="text-slate-500">تعلم الكلمات الأساسية من خلال ألعاب تفاعلية مدمجة</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => startLearning('part2')}
            className="p-8 bg-white rounded-[2.5rem] shadow-xl border-2 border-slate-100 text-right group hover:border-indigo-300 transition-all relative overflow-hidden"
          >
            {progress[unit.id]?.part2?.completed && (
              <div className="absolute top-4 left-4 text-emerald-500">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            )}
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600 w-fit mb-6">
              <Star className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">{unit.part2.title}</h3>
            <p className="text-slate-500">كلمات إضافية، تمارين، وقطعة فهم بأسلوب اللعب</p>
          </motion.button>

          {progress[unit.id]?.part1?.completed && progress[unit.id]?.part2?.completed && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setQuizType('unit');
                setViewMode('unitTest');
                sounds.tap();
              }}
              className="md:col-span-2 p-8 bg-indigo-600 rounded-[2.5rem] shadow-xl text-white text-center group"
            >
              <Trophy className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <h3 className="text-2xl font-black mb-2">الاختبار الشامل للوحدة</h3>
              <p className="text-indigo-100">أثبت جدارتك واحصل على الشهادة!</p>
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );

  const renderQuiz = (questions: Question[], nextMode: ViewMode) => (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-slate-900">
          {quizType === 'mini' ? 'تحدي سريع!' : quizType === 'full' ? 'اختبار الجزء' : 'الاختبار الشامل'}
        </h2>
        <p className="text-slate-500">اختر الإجابة الصحيحة</p>
      </div>

      <div className="space-y-6">
        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white p-8 rounded-[2rem] shadow-lg border border-slate-100 space-y-6">
            <p className="text-xl font-bold text-slate-800">{idx + 1}. {q.text}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setQuizAnswers({ ...quizAnswers, [q.id]: opt });
                    sounds.pop();
                  }}
                  className={`p-4 rounded-2xl text-right font-bold border-2 transition-all ${
                    quizAnswers[q.id] === opt 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                      : 'bg-white border-slate-100 hover:border-indigo-200'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          let correct = 0;
          questions.forEach(q => {
            if (quizAnswers[q.id] === q.correctAnswer) correct++;
          });
          setScore(correct);
          setViewMode(nextMode);
          sounds.celebration();
        }}
        className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3"
      >
        عرض النتيجة <ArrowRight className="w-6 h-6" />
      </button>
    </div>
  );

  const renderPassage = () => {
    if (!unit || !activePart) return null;
    const passage = unit[activePart].readingPassage;
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 space-y-8">
          <div className="flex items-center gap-4 text-indigo-600">
            <FileText className="w-10 h-10" />
            <h2 className="text-3xl font-black">{passage.title}</h2>
          </div>
          <p className="text-xl leading-relaxed text-slate-700 text-justify" dir="ltr">
            {passage.content}
          </p>
        </div>

        <div className="space-y-6">
          <h3 className="text-2xl font-black text-slate-900 text-center">أسئلة الفهم</h3>
          {passage.questions.map((q, idx) => (
            <div key={q.id} className="bg-white p-8 rounded-[2rem] shadow-lg border border-slate-100 space-y-6">
              <p className="text-xl font-bold text-slate-800">{idx + 1}. {q.text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setQuizAnswers({ ...quizAnswers, [q.id]: opt });
                      sounds.pop();
                    }}
                    className={`p-4 rounded-2xl text-right font-bold border-2 transition-all ${
                      quizAnswers[q.id] === opt 
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                        : 'bg-white border-slate-100 hover:border-emerald-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setQuizType('full');
            setViewMode('partTest');
            sounds.tap();
          }}
          className="w-full py-6 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3"
        >
          انتقل للاختبار النهائي للجزء <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <AnimatePresence mode="wait">
        {viewMode === 'selection' && renderSelection()}
        
        {viewMode === 'masteryGame' && unit && activePart && (
          <MasteryGame 
            words={unit[activePart].words} 
            onComplete={handleMasteryComplete}
            onClose={() => setViewMode('selection')}
          />
        )}

        {viewMode === 'partTest' && renderQuiz(getQuizQuestions(), 'selection')}
        {viewMode === 'passage' && renderPassage()}
        {viewMode === 'unitTest' && renderQuiz(getQuizQuestions(), 'selection')}
      </AnimatePresence>
    </div>
  );
};

export default Curriculum;
