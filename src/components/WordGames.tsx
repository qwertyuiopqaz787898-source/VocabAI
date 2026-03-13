import { useState, useEffect, useRef } from 'react';
import { useFlashcards } from '../hooks/useFlashcards';
import { useUserRewards } from '../hooks/useUserRewards';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, BrainCircuit, Type, Zap, ChevronRight, Trophy, PlayCircle, Loader2, Volume2, Star, Sparkles } from 'lucide-react';
import { generateTTS } from '../services/ai';
import { sounds } from '../utils/sounds';

import WordLab from './WordLab';

type GameType = 'menu' | 'flashcards' | 'match' | 'spell' | 'quiz' | 'hangman' | 'scramble' | 'wordsearch' | 'synonym' | 'antonym' | 'sentence' | 'lab';

function WordSearchGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [grid, setGrid] = useState<string[][]>([]);
  const [wordsToFind, setWordsToFind] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selection, setSelection] = useState<{ r: number, c: number }[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const gridSize = 10;

  useEffect(() => {
    initGame();
  }, [cards]);

  const initGame = () => {
    const selectedWords = cards.slice(0, 5).map(c => c.word.toUpperCase());
    setWordsToFind(selectedWords);
    setFoundWords([]);
    
    // Create empty grid
    const newGrid = Array(gridSize).fill(null).map(() => Array(gridSize).fill(''));
    
    // Place words
    selectedWords.forEach(word => {
      let placed = false;
      while (!placed) {
        const direction = Math.random() > 0.5 ? 'H' : 'V';
        const row = Math.floor(Math.random() * gridSize);
        const col = Math.floor(Math.random() * gridSize);
        
        if (direction === 'H' && col + word.length <= gridSize) {
          let canPlace = true;
          for (let i = 0; i < word.length; i++) {
            if (newGrid[row][col + i] !== '' && newGrid[row][col + i] !== word[i]) canPlace = false;
          }
          if (canPlace) {
            for (let i = 0; i < word.length; i++) newGrid[row][col + i] = word[i];
            placed = true;
          }
        } else if (direction === 'V' && row + word.length <= gridSize) {
          let canPlace = true;
          for (let i = 0; i < word.length; i++) {
            if (newGrid[row + i][col] !== '' && newGrid[row + i][col] !== word[i]) canPlace = false;
          }
          if (canPlace) {
            for (let i = 0; i < word.length; i++) newGrid[row + i][col] = word[i];
            placed = true;
          }
        }
      }
    });

    // Fill remaining
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (newGrid[r][c] === '') newGrid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
    setGrid(newGrid);
  };

  const handleMouseDown = (r: number, c: number) => {
    setIsSelecting(true);
    setSelection([{ r, c }]);
  };

  const handleMouseEnter = (r: number, c: number) => {
    if (isSelecting) {
      setSelection(prev => [...prev, { r, c }]);
    }
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
    const selectedWord = selection.map(s => grid[s.r][s.c]).join('');
    const reversedWord = selectedWord.split('').reverse().join('');
    
    if (wordsToFind.includes(selectedWord) && !foundWords.includes(selectedWord)) {
      setFoundWords(prev => [...prev, selectedWord]);
      addPoints(20);
      sounds.success();
    } else if (wordsToFind.includes(reversedWord) && !foundWords.includes(reversedWord)) {
      setFoundWords(prev => [...prev, reversedWord]);
      addPoints(20);
      sounds.success();
    }
    setSelection([]);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
      <div 
        className="grid gap-1 p-2 bg-slate-200 rounded-xl select-none"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
        onMouseLeave={() => { setIsSelecting(false); setSelection([]); }}
      >
        {grid.map((row, rIdx) => (
          row.map((char, cIdx) => {
            const isSelected = selection.some(s => s.r === rIdx && s.c === cIdx);
            return (
              <div
                key={`${rIdx}-${cIdx}`}
                onMouseDown={() => handleMouseDown(rIdx, cIdx)}
                onMouseEnter={() => handleMouseEnter(rIdx, cIdx)}
                onMouseUp={handleMouseUp}
                className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-bold rounded-lg cursor-pointer transition-colors ${
                  isSelected ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-indigo-50'
                }`}
              >
                {char}
              </div>
            );
          })
        ))}
      </div>

      <div className="w-full md:w-64 space-y-4">
        <h4 className="font-bold text-slate-800 border-b pb-2">كلمات لازم تلاقيها:</h4>
        <div className="flex flex-wrap md:flex-col gap-2">
          {wordsToFind.map(word => (
            <div 
              key={word} 
              className={`px-3 py-2 rounded-xl font-bold transition-all ${
                foundWords.includes(word) 
                  ? 'bg-emerald-100 text-emerald-700 line-through opacity-50' 
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {word}
            </div>
          ))}
        </div>
        {foundWords.length === wordsToFind.length && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <p className="text-emerald-600 font-bold">عاش يا بطل! خلصت اللعبة</p>
            <button onClick={initGame} className="mt-2 text-sm font-bold text-indigo-600 hover:underline">العب تاني</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function WordGames({ curriculumWords = [] }: { curriculumWords?: any[] }) {
  const { flashcards } = useFlashcards();
  const { addPoints } = useUserRewards();
  const [activeGame, setActiveGame] = useState<GameType>('menu');
  const [wordSource, setWordSource] = useState<'flashcards' | 'recent' | 'curriculum'>(curriculumWords.length > 0 ? 'curriculum' : 'flashcards');
  const [recentWords, setRecentWords] = useState<any[]>([]);

  useEffect(() => {
    if (curriculumWords.length > 0) {
      setWordSource('curriculum');
    }
  }, [curriculumWords]);

  useEffect(() => {
    const saved = localStorage.getItem('clicked_words_detailed');
    if (saved) {
      setRecentWords(JSON.parse(saved));
    }
  }, []);

  const currentWords = wordSource === 'flashcards' ? flashcards : wordSource === 'recent' ? recentWords : curriculumWords;

  if (currentWords.length < 4 && wordSource === 'flashcards') {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Gamepad2 className="w-10 h-10 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">محتاج كلمات أكتر!</h2>
        <p className="text-slate-500 mb-6">عشان تلعب وتستمتع، لازم يكون معاك على الأقل 4 كلمات في الفلاش كاردز. روح احفظ كلمات جديدة الأول!</p>
        {recentWords.length >= 4 && (
          <button 
            onClick={() => setWordSource('recent')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-colors"
          >
            العب بالكلمات اللي ضغطت عليها في القطع ({recentWords.length} كلمة)
          </button>
        )}
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {activeGame === 'menu' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-2">
                  ألعاب الكلمات <Gamepad2 className="w-6 h-6 text-indigo-500" />
                </h2>
                <p className="text-slate-500">
                  العب واتعلم! اختار اللعبة اللي تعجبك عشان تثبت الكلمات في دماغك.
                </p>
              </div>
              
              <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
                <button
                  onClick={() => setWordSource('flashcards')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${wordSource === 'flashcards' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  الفلاش كاردز ({flashcards.length})
                </button>
                <button
                  onClick={() => setWordSource('recent')}
                  disabled={recentWords.length < 4}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${wordSource === 'recent' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'} ${recentWords.length < 4 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  كلمات القطع ({recentWords.length})
                </button>
                {curriculumWords.length > 0 && (
                  <button
                    onClick={() => {
                      setWordSource('curriculum');
                      setActiveGame('hangman');
                      sounds.tap();
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${wordSource === 'curriculum' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    كلمات المنهج ({curriculumWords.length})
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GameCard 
              title="مختبر الكلمات (Word Lab)" 
              desc="اكتب أي كلمة وهات تفاصيلها واتعلمها بالذكاء الاصطناعي!" 
              icon={<Sparkles className="w-8 h-8 text-amber-500" />} 
              color="bg-amber-50" 
              onClick={() => { sounds.tap(); setActiveGame('lab'); }} 
            />
            <GameCard 
              title="الفلاش كاردز الكلاسيكية" 
              desc="وجه الكلمة بالإنجليزي، والضهر فيه المعنى والتعريف والمثال." 
              icon={<BrainCircuit className="w-8 h-8 text-blue-500" />} 
              color="bg-blue-50" 
              onClick={() => { sounds.tap(); setActiveGame('flashcards'); }} 
            />
            <GameCard 
              title="تحدي المشنقة (Hangman)" 
              desc="خمن حروف الكلمة قبل ما الراجل يتشنق! تحدي ذكاء وسرعة." 
              icon={<Star className="w-8 h-8 text-red-500" />} 
              color="bg-red-50" 
              onClick={() => { sounds.tap(); setActiveGame('hangman'); }} 
            />
            <GameCard 
              title="توصيل الكلمات (Match)" 
              desc="وصل الكلمة الإنجليزي بمعناها العربي في أسرع وقت." 
              icon={<Zap className="w-8 h-8 text-amber-500" />} 
              color="bg-amber-50" 
              onClick={() => { sounds.tap(); setActiveGame('match'); }} 
            />
            <GameCard 
              title="تحدي الإملاء (Spelling)" 
              desc="اسمع الكلمة واكتبها صح عشان متغلطش في الـ Writing." 
              icon={<Type className="w-8 h-8 text-emerald-500" />} 
              color="bg-emerald-50" 
              onClick={() => { sounds.tap(); setActiveGame('spell'); }} 
            />
            <GameCard 
              title="ترتيب الحروف (Scramble)" 
              desc="رتب حروف الكلمة المبعثرة عشان تعرفها!" 
              icon={<Zap className="w-8 h-8 text-orange-500" />} 
              color="bg-orange-50" 
              onClick={() => { sounds.tap(); setActiveGame('scramble'); }} 
            />
            <GameCard 
              title="البحث عن الكلمات (Word Search)" 
              desc="دور على الكلمات في شبكة الحروف!" 
              icon={<Gamepad2 className="w-8 h-8 text-sky-500" />} 
              color="bg-sky-50" 
              onClick={() => { sounds.tap(); setActiveGame('wordsearch'); }} 
            />
            <GameCard 
              title="اختيار المرادف (Synonym)" 
              desc="اختار المرادف الصحيح للكلمة." 
              icon={<Type className="w-8 h-8 text-teal-500" />} 
              color="bg-teal-50" 
              onClick={() => { sounds.tap(); setActiveGame('synonym'); }} 
            />
            <GameCard 
              title="اختيار الضد (Antonym)" 
              desc="اختار عكس الكلمة الصحيح." 
              icon={<Type className="w-8 h-8 text-pink-500" />} 
              color="bg-pink-50" 
              onClick={() => { sounds.tap(); setActiveGame('antonym'); }} 
            />
            <GameCard 
              title="بناء الجملة (Sentence Builder)" 
              desc="رتب الكلمات عشان تكون جملة مفيدة." 
              icon={<Type className="w-8 h-8 text-indigo-500" />} 
              color="bg-indigo-50" 
              onClick={() => { sounds.tap(); setActiveGame('sentence'); }} 
            />
            <GameCard 
              title="اختبار السرعة (Quiz)" 
              desc="اختيارات سريعة عشان تدرب على أسئلة الـ MCQ." 
              icon={<Trophy className="w-8 h-8 text-purple-500" />} 
              color="bg-purple-50" 
              onClick={() => { sounds.tap(); setActiveGame('quiz'); }} 
            />
          </div>
        </motion.div>
      )}

      {activeGame !== 'menu' && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between sticky top-20 z-10"
        >
          <button
            onClick={() => { sounds.tap(); setActiveGame('menu'); }}
            className="text-slate-500 hover:text-slate-700 flex items-center gap-1 text-sm font-medium"
          >
            <ChevronRight className="w-4 h-4" /> رجوع للألعاب
          </button>
          <h3 className="font-bold text-slate-800">
            {activeGame === 'flashcards' && 'الفلاش كاردز الكلاسيكية'}
            {activeGame === 'match' && 'توصيل الكلمات'}
            {activeGame === 'spell' && 'تحدي الإملاء'}
            {activeGame === 'scramble' && 'ترتيب الحروف'}
            {activeGame === 'wordsearch' && 'البحث عن الكلمات'}
            {activeGame === 'synonym' && 'اختيار المرادف'}
            {activeGame === 'antonym' && 'اختيار الضد'}
            {activeGame === 'sentence' && 'بناء الجملة'}
            {activeGame === 'quiz' && 'اختبار السرعة'}
            {activeGame === 'hangman' && 'تحدي المشنقة'}
            {activeGame === 'lab' && 'مختبر الكلمات الذكي'}
          </h3>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {activeGame === 'flashcards' && <motion.div key="flashcards" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><FlashcardsGame cards={currentWords} /></motion.div>}
        {activeGame === 'match' && <motion.div key="match" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><MatchGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'spell' && <motion.div key="spell" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><SpellingGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'scramble' && <motion.div key="scramble" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><ScrambleGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'wordsearch' && <motion.div key="wordsearch" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><WordSearchGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'synonym' && <motion.div key="synonym" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><div className="text-center py-20">لعبة المرادفات قريباً!</div></motion.div>}
        {activeGame === 'antonym' && <motion.div key="antonym" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><div className="text-center py-20">لعبة الأضداد قريباً!</div></motion.div>}
        {activeGame === 'sentence' && <motion.div key="sentence" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><div className="text-center py-20">لعبة بناء الجملة قريباً!</div></motion.div>}
        {activeGame === 'quiz' && <motion.div key="quiz" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><QuizGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'hangman' && <motion.div key="hangman" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><HangmanGame cards={currentWords} addPoints={addPoints} /></motion.div>}
        {activeGame === 'lab' && <motion.div key="lab" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}><WordLab /></motion.div>}
      </AnimatePresence>
    </motion.div>
  );
}

function GameCard({ title, desc, icon, color, onClick }: any) {
  return (
    <motion.button 
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => {
        sounds.tap();
        onClick();
      }}
      className="flex flex-col items-center text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-indigo-200 transition-all group"
    >
      <div className={`w-20 h-20 rounded-2xl ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm">{desc}</p>
    </motion.button>
  );
}

function ScrambleGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const card = cards[currentIndex];

  useEffect(() => {
    const word = card.word.toLowerCase();
    let scrambledWord = word.split('').sort(() => 0.5 - Math.random()).join('');
    // Ensure it's not the same as the original word
    while (scrambledWord === word && word.length > 1) {
      scrambledWord = word.split('').sort(() => 0.5 - Math.random()).join('');
    }
    setScrambled(scrambledWord);
    setInput('');
    setStatus('idle');
  }, [currentIndex, cards]);

  const checkWord = () => {
    if (input.toLowerCase().trim() === card.word.toLowerCase()) {
      sounds.success();
      setStatus('correct');
      addPoints(10);
      setTimeout(() => {
        setStatus('idle');
        setCurrentIndex((prev) => (prev + 1) % cards.length);
      }, 1500);
    } else {
      sounds.error();
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 1500);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
      <div className="text-slate-500 font-medium mb-8">الكلمة {currentIndex + 1} من {cards.length}</div>
      
      <div className="text-5xl font-black text-indigo-600 mb-8 tracking-widest" dir="ltr">
        {scrambled.toUpperCase()}
      </div>

      <p className="text-lg text-slate-600 mb-6 font-medium">المعنى: {card.meaning}</p>

      <input 
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && checkWord()}
        placeholder="رتب الحروف هنا..."
        className={`w-full text-center text-2xl p-4 rounded-xl border-2 outline-none transition-colors mb-6 ${
          status === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
          status === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
          'border-slate-200 focus:border-indigo-500'
        }`}
        dir="ltr"
        autoComplete="off"
        spellCheck="false"
      />

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={checkWord}
        className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors"
      >
        تأكيد
      </motion.button>
    </div>
  );
}


function FlashcardsGame({ cards }: { cards: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const playAudio = async (e: any, word: string) => {
    e.stopPropagation();
    if (isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      const audioData = await generateTTS(word);
      if (audioData) {
        const audio = new Audio(audioData);
        audio.onended = () => setIsPlayingAudio(false);
        await audio.play();
      } else {
        setIsPlayingAudio(false);
      }
    } catch (error) {
      console.error("Failed to play audio:", error);
      setIsPlayingAudio(false);
    }
  };

  const nextCard = () => {
    sounds.tap();
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev + 1) % cards.length), 150);
  };

  const prevCard = () => {
    sounds.tap();
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length), 150);
  };

  const card = cards[currentIndex];

  return (
    <div className="flex flex-col items-center max-w-lg mx-auto py-10">
      <div className="text-slate-500 font-medium mb-6">
        كارت {currentIndex + 1} من {cards.length}
      </div>
      
      <div 
        className="w-full aspect-[4/3] perspective-1000 cursor-pointer mb-8"
        onClick={() => {
          sounds.swoosh();
          setIsFlipped(!isFlipped);
        }}
      >
        <motion.div
          className="w-full h-full relative preserve-3d transition-transform duration-500"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-lg border-2 border-indigo-100 flex flex-col items-center justify-center p-8 text-center">
            <div className="absolute top-4 right-4">
              <button
                onClick={(e) => playAudio(e, card.word)}
                disabled={isPlayingAudio}
                className="p-3 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                {isPlayingAudio ? <Loader2 className="w-6 h-6 animate-spin" /> : <Volume2 className="w-6 h-6" />}
              </button>
            </div>
            <h3 className="text-4xl font-bold text-indigo-600 mb-4" dir="ltr">{card.word}</h3>
            <p className="text-slate-400 text-sm">اضغط عشان تقلب الكارت</p>
          </div>
          
          {/* Back */}
          <div className="absolute inset-0 backface-hidden bg-indigo-600 rounded-3xl shadow-lg flex flex-col items-center justify-center p-8 text-center text-white" style={{ transform: 'rotateY(180deg)' }}>
            <div className="absolute top-4 right-4">
              <button
                onClick={(e) => playAudio(e, card.word)}
                disabled={isPlayingAudio}
                className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors disabled:opacity-50"
              >
                {isPlayingAudio ? <Loader2 className="w-6 h-6 animate-spin" /> : <Volume2 className="w-6 h-6" />}
              </button>
            </div>
            <div className="space-y-2">
              <p className="text-indigo-200 text-sm uppercase tracking-widest">المعنى بالعربي</p>
              <h3 className="text-4xl font-bold">{card.meaning}</h3>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center gap-4 w-full">
        <button onClick={nextCard} className="flex-1 py-4 bg-white rounded-2xl shadow-sm border border-slate-200 font-bold text-slate-700 hover:bg-slate-50">
          التالي
        </button>
        <button onClick={prevCard} className="flex-1 py-4 bg-white rounded-2xl shadow-sm border border-slate-200 font-bold text-slate-700 hover:bg-slate-50">
          السابق
        </button>
      </div>
    </div>
  );
}

function MatchGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Select 6 random cards
    const shuffled = [...cards].sort(() => 0.5 - Math.random()).slice(0, 6);
    const gameItems = [];
    shuffled.forEach((c, i) => {
      gameItems.push({ id: i * 2, text: c.word, matchId: i, type: 'en' });
      gameItems.push({ id: i * 2 + 1, text: c.meaning, matchId: i, type: 'ar' });
    });
    setItems(gameItems.sort(() => 0.5 - Math.random()));
  }, [cards]);

  const handleSelect = (index: number) => {
    if (selected.length === 2 || matched.includes(index) || selected.includes(index)) return;

    const newSelected = [...selected, index];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      const item1 = items[newSelected[0]];
      const item2 = items[newSelected[1]];

      if (item1.matchId === item2.matchId && item1.type !== item2.type) {
        sounds.success();
        setMatched([...matched, newSelected[0], newSelected[1]]);
        setScore(s => s + 10);
        setSelected([]);
      } else {
        sounds.error();
        setTimeout(() => setSelected([]), 1000);
      }
    }
  };

  if (matched.length === items.length && items.length > 0) {
    sounds.celebration();
    addPoints(50);
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-20 bg-white rounded-3xl border border-slate-100"
      >
        <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-slate-800 mb-2">عاش يا بطل!</h2>
        <p className="text-slate-500 mb-6">خلصت اللعبة وسكورك {score}</p>
        <button onClick={() => { sounds.tap(); setMatched([]); }} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold">
          العب تاني
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl border border-slate-100">
        <span className="font-bold text-slate-500">السكور: <span className="text-indigo-600">{score}</span></span>
        <span className="font-bold text-slate-500">المتطابق: {matched.length / 2} / {items.length / 2}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {items.map((item, index) => {
          const isSelected = selected.includes(index);
          const isMatched = matched.includes(index);
          return (
            <motion.button
              whileHover={{ scale: isMatched ? 0.95 : 1.02 }}
              whileTap={{ scale: isMatched ? 0.95 : 0.98 }}
              key={item.id}
              onClick={() => {
                sounds.pop();
                handleSelect(index);
              }}
              disabled={isMatched}
              className={`p-6 rounded-2xl text-lg font-bold transition-all ${
                isMatched 
                  ? 'bg-emerald-100 text-emerald-700 opacity-50 scale-95' 
                  : isSelected 
                    ? 'bg-indigo-600 text-white scale-105 shadow-lg' 
                    : 'bg-white text-slate-700 border-2 border-slate-100 hover:border-indigo-300 hover:shadow-md'
              }`}
              dir={item.type === 'en' ? 'ltr' : 'rtl'}
            >
              {item.text}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function SpellingGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const card = cards[currentIndex];

  const playWord = async () => {
    if (playing) return;
    setPlaying(true);
    try {
      const url = await generateTTS(card.word);
      if (url) {
        if (audioRef.current) audioRef.current.pause();
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setPlaying(false);
        audio.onerror = () => setPlaying(false);
        await audio.play();
      } else {
        setPlaying(false);
      }
    } catch (e) {
      setPlaying(false);
    }
  };

  const checkSpelling = () => {
    if (input.toLowerCase().trim() === card.word.toLowerCase()) {
      sounds.success();
      setStatus('correct');
      addPoints(15);
      setTimeout(() => {
        setInput('');
        setStatus('idle');
        setCurrentIndex((prev) => (prev + 1) % cards.length);
      }, 1500);
    } else {
      sounds.error();
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 1500);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
      <div className="text-slate-500 font-medium mb-8">الكلمة {currentIndex + 1} من {cards.length}</div>
      
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={playWord}
        className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-8 transition-colors ${playing ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-500'}`}
      >
        {playing ? <Loader2 className="w-10 h-10 animate-spin" /> : <Volume2 className="w-10 h-10" />}
      </motion.button>

      <p className="text-lg text-slate-600 mb-6 font-medium">المعنى: {card.meaning}</p>

      <input 
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
        placeholder="اكتب الكلمة بالإنجليزي هنا..."
        className={`w-full text-center text-2xl p-4 rounded-xl border-2 outline-none transition-colors mb-6 ${
          status === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
          status === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
          'border-slate-200 focus:border-indigo-500'
        }`}
        dir="ltr"
        autoComplete="off"
        spellCheck="false"
      />

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={checkSpelling}
        className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors"
      >
        تأكيد
      </motion.button>
    </div>
  );
}

function QuizGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (currentIndex >= cards.length) {
      setFinished(true);
      return;
    }
    
    const currentCard = cards[currentIndex];
    const wrongOptions = cards
      .filter(c => c.word !== currentCard.word)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
      .map(c => c.meaning);
      
    // If we don't have enough cards for wrong options, duplicate some or add placeholders
    while (wrongOptions.length < 3) {
      wrongOptions.push("معنى خاطئ " + Math.random().toString().slice(2, 5));
    }

    setOptions([currentCard.meaning, ...wrongOptions].sort(() => 0.5 - Math.random()));
    setSelected(null);
  }, [currentIndex, cards]);

  const handleSelect = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    
    const isCorrect = opt === cards[currentIndex].meaning;
    if (isCorrect) {
      sounds.success();
      setScore(s => s + 1);
      addPoints(5);
    } else {
      sounds.error();
    }

    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
    }, 1500);
  };

  if (finished) {
    sounds.celebration();
    addPoints(score * 20);
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-20 bg-white rounded-3xl border border-slate-100"
      >
        <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-slate-800 mb-2">انتهى الاختبار!</h2>
        <p className="text-slate-500 mb-6">جبت {score} من {cards.length}</p>
        <button onClick={() => { sounds.tap(); setCurrentIndex(0); setScore(0); setFinished(false); }} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold">
          العب تاني
        </button>
      </motion.div>
    );
  }

  const card = cards[currentIndex];

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
      <div className="flex justify-between items-center mb-8 text-slate-500 font-medium">
        <span>السؤال {currentIndex + 1} من {cards.length}</span>
        <span>السكور: {score}</span>
      </div>

      <h3 className="text-4xl font-bold text-indigo-600 mb-10" dir="ltr">{card?.word}</h3>

      <div className="space-y-3">
        {options.map((opt, i) => {
          const isSelected = selected === opt;
          const isCorrect = opt === card?.meaning;
          
          let btnClass = "w-full p-4 rounded-xl border-2 font-bold text-lg transition-all ";
          if (!selected) {
            btnClass += "bg-white border-slate-100 text-slate-700 hover:border-indigo-300 hover:bg-slate-50";
          } else {
            if (isCorrect) {
              btnClass += "bg-emerald-50 border-emerald-500 text-emerald-700";
            } else if (isSelected && !isCorrect) {
              btnClass += "bg-red-50 border-red-500 text-red-700";
            } else {
              btnClass += "bg-white border-slate-100 text-slate-400 opacity-50";
            }
          }

          return (
            <motion.button 
              whileHover={{ scale: selected ? 1 : 1.02 }}
              whileTap={{ scale: selected ? 1 : 0.98 }}
              key={opt}
              disabled={!!selected} 
              onClick={() => handleSelect(opt)} 
              className={btnClass}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function HangmanGame({ cards, addPoints }: { cards: any[], addPoints: (p: number) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const card = cards[currentIndex];
  const word = card.word.toUpperCase();
  const maxWrong = 6;

  const handleGuess = (letter: string) => {
    if (status !== 'playing' || guessedLetters.includes(letter)) return;

    setGuessedLetters([...guessedLetters, letter]);
    if (!word.includes(letter)) {
      sounds.error();
      setWrongGuesses(prev => prev + 1);
    } else {
      sounds.pop();
    }
  };

  useEffect(() => {
    if (wrongGuesses >= maxWrong) {
      setStatus('lost');
      sounds.error();
    } else if (word.split('').every(l => l === ' ' || guessedLetters.includes(l))) {
      setStatus('won');
      sounds.celebration();
    }
  }, [guessedLetters, wrongGuesses, word]);

  const resetGame = () => {
    if (status === 'won') addPoints(20);
    setCurrentIndex(prev => (prev + 1) % cards.length);
    setGuessedLetters([]);
    setWrongGuesses(0);
    setStatus('playing');
  };

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
      <div className="flex justify-between items-center mb-8 text-slate-500 font-medium">
        <span>الكلمة {currentIndex + 1} من {cards.length}</span>
        <span className="text-red-500">الأخطاء: {wrongGuesses} / {maxWrong}</span>
      </div>

      {/* Hangman Drawing (Simple) */}
      <div className="mb-8 flex justify-center">
        <svg width="120" height="120" viewBox="0 0 120 120" className="text-slate-800">
          <line x1="20" y1="110" x2="100" y2="110" stroke="currentColor" strokeWidth="4" />
          <line x1="40" y1="110" x2="40" y2="20" stroke="currentColor" strokeWidth="4" />
          <line x1="40" y1="20" x2="80" y2="20" stroke="currentColor" strokeWidth="4" />
          <line x1="80" y1="20" x2="80" y2="40" stroke="currentColor" strokeWidth="4" />
          {wrongGuesses > 0 && <circle cx="80" cy="50" r="10" stroke="currentColor" strokeWidth="4" fill="none" />}
          {wrongGuesses > 1 && <line x1="80" y1="60" x2="80" y2="85" stroke="currentColor" strokeWidth="4" />}
          {wrongGuesses > 2 && <line x1="80" y1="65" x2="65" y2="75" stroke="currentColor" strokeWidth="4" />}
          {wrongGuesses > 3 && <line x1="80" y1="65" x2="95" y2="75" stroke="currentColor" strokeWidth="4" />}
          {wrongGuesses > 4 && <line x1="80" y1="85" x2="65" y2="100" stroke="currentColor" strokeWidth="4" />}
          {wrongGuesses > 5 && <line x1="80" y1="85" x2="95" y2="100" stroke="currentColor" strokeWidth="4" />}
        </svg>
      </div>

      <div className="mb-8">
        <p className="text-slate-500 mb-2">المعنى: {card.meaning}</p>
        <div className="flex flex-wrap justify-center gap-2" dir="ltr">
          {word.split('').map((letter, i) => (
            <div key={`${letter}-${i}`} className="w-8 h-10 border-b-4 border-slate-200 flex items-center justify-center text-2xl font-black text-indigo-600">
              {guessedLetters.includes(letter) || letter === ' ' ? letter : ''}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {status === 'playing' ? (
          <motion.div 
            key="alphabet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-7 sm:grid-cols-9 gap-2"
          >
            {alphabet.map(l => (
              <button
                key={l}
                onClick={() => handleGuess(l)}
                disabled={guessedLetters.includes(l)}
                className={`p-2 rounded-lg font-bold transition-all ${
                  guessedLetters.includes(l) 
                    ? word.includes(l) ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                    : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-100'
                }`}
              >
                {l}
              </button>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            key="result"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`p-6 rounded-2xl ${status === 'won' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
          >
            <h4 className="text-2xl font-bold mb-2">{status === 'won' ? 'مبروك! خمنت الكلمة صح' : 'للأسف! خسرت المرة دي'}</h4>
            <p className="mb-4">الكلمة كانت: <span className="font-black" dir="ltr">{word}</span></p>
            <button onClick={resetGame} className="px-8 py-2 bg-white rounded-xl font-bold shadow-sm border border-current">
              الكلمة اللي بعدها
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
