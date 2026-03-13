import { useFlashcards } from '../hooks/useFlashcards';
import { useActivity } from '../hooks/useActivity';
import { motion } from 'motion/react';
import { TreePine, Sprout, Leaf, Bird, Apple, Droplets, CloudRain, Users, ShieldAlert } from 'lucide-react';

export default function GrowthTree() {
  const { flashcards } = useFlashcards();
  const { activity } = useActivity();

  const totalWords = flashcards.length;

  // Calculate Stage
  let stage = 1;
  let stageName = 'بذرة';
  let stageDescription = 'أول ما تبدأ تحفظ أول 50 كلمة.';
  let nextGoal = 50;
  let TreeIcon = Leaf;
  let treeColor = 'text-emerald-500';

  if (totalWords >= 1000) {
    stage = 5;
    stageName = 'غابة عملاقة';
    stageDescription = 'خلصت المنهج كله وبدأت تراجع!';
    nextGoal = 1000;
    TreeIcon = TreePine;
  } else if (totalWords >= 500) {
    stage = 4;
    stageName = 'شجرة مثمرة';
    stageDescription = 'لميت نص كلمات المنهج.';
    nextGoal = 1000;
    TreeIcon = TreePine;
  } else if (totalWords >= 200) {
    stage = 3;
    stageName = 'شجيرة';
    stageDescription = 'خلصت كلمات أول 3 وحدات.';
    nextGoal = 500;
    TreeIcon = TreePine;
  } else if (totalWords >= 50) {
    stage = 2;
    stageName = 'فسيلة';
    stageDescription = 'وصلت لـ 200 كلمة.';
    nextGoal = 200;
    TreeIcon = Sprout;
  }

  // Calculate Watering Status
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let daysSinceLastReview = 0;
  const activityDates = Object.keys(activity).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  if (activityDates.length > 0) {
    const lastDate = new Date(activityDates[0]);
    lastDate.setHours(0, 0, 0, 0);
    const diffTime = Math.abs(today.getTime() - lastDate.getTime());
    daysSinceLastReview = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  } else {
    daysSinceLastReview = 4; // Default to wilted if no activity
  }

  const isWilted = daysSinceLastReview >= 3;
  if (isWilted) {
    treeColor = 'text-amber-500'; // Wilted color
  }

  // Calculate Fruits (1 fruit per 20 words)
  const fruitsCount = Math.floor(totalWords / 20);
  const fruits = Array.from({ length: fruitsCount }).map((_, i) => {
    // Alternate colors to represent different word types
    const colors = ['text-red-500', 'text-yellow-400', 'text-orange-500'];
    return colors[i % colors.length];
  });

  // Calculate Birds (1 bird per 100 words - simulating unit completion)
  const birdsCount = Math.floor(totalWords / 100);
  const birds = Array.from({ length: birdsCount }).map((_, i) => {
    const messages = [
      'عاش يا بطل! كمل',
      'تريكة: ركز في حروف الجر',
      'وحش الإنجليزي وصل',
      'مفيش حاجة صعبة عليك',
      'هانت يا هندسة/يا دكتور',
    ];
    return messages[i % messages.length];
  });

  // Mock Social Forest
  const socialForest = [
    { id: 1, name: 'أحمد', words: 450, stage: 3 },
    { id: 2, name: 'مريم', words: 820, stage: 4 },
    { id: 3, name: 'عمر', words: 150, stage: 2 },
    { id: 4, name: 'سارة', words: 1100, stage: 5 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-2">
            لوحة الشجرة <TreePine className="w-6 h-6 text-emerald-500" />
          </h2>
          <p className="text-slate-500">
            شجرتك بتكبر مع كل كلمة بتحفظها. راجع باستمرار عشان تفضل خضراء ومثمرة!
          </p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 w-full md:w-auto"
        >
          <div className="text-center">
            <p className="text-xs text-slate-500 mb-1">إجمالي الكلمات</p>
            <p className="text-2xl font-bold text-indigo-600">{totalWords}</p>
          </div>
          <div className="w-px h-10 bg-slate-200"></div>
          <div className="text-center">
            <p className="text-xs text-slate-500 mb-1">المرحلة الحالية</p>
            <p className="text-lg font-bold text-emerald-600">{stageName}</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Tree View */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden min-h-[400px] flex flex-col items-center justify-center">
          
          {/* Watering Alert */}
          {isWilted && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-4 left-4 right-4 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl flex items-center gap-3 z-10"
            >
              <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0" />
              <p className="text-sm font-medium">
                شجرتك دبلانة عشان بقالك {daysSinceLastReview} أيام مراجعتش! روح قسم "المراجعة الذكية" واسقيها.
              </p>
            </motion.div>
          )}

          {/* Tree Visualization */}
          <div className="relative mt-12 mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="relative z-10"
            >
              <TreeIcon className={`w-48 h-48 sm:w-64 sm:h-64 ${treeColor} transition-colors duration-1000`} strokeWidth={1.5} />
            </motion.div>

            {/* Fruits */}
            <div className="absolute inset-0 z-20 pointer-events-none">
              {fruits.map((color, i) => {
                // Random position around the tree top
                const angle = (i * 137.5) * (Math.PI / 180);
                const radius = 30 + (i % 40);
                const top = 40 + Math.sin(angle) * radius;
                const left = 50 + Math.cos(angle) * radius;
                
                return (
                  <motion.div
                    key={`apple-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="absolute"
                    style={{ top: `${top}%`, left: `${left}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    <Apple className={`w-4 h-4 ${color} fill-current`} />
                  </motion.div>
                );
              })}
            </div>

            {/* Birds */}
            <div className="absolute inset-0 z-30 pointer-events-none">
              {birds.map((msg, i) => {
                const top = 20 + (i * 15) % 40;
                const left = i % 2 === 0 ? 20 : 80;
                
                return (
                  <motion.div
                    key={`friend-${i}`}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.2 }}
                    whileHover={{ scale: 1.2 }}
                    className="absolute group pointer-events-auto cursor-help"
                    style={{ top: `${top}%`, left: `${left}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    <Bird className="w-6 h-6 text-blue-400 fill-current" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[150px] bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity text-center">
                      {msg}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            
            {/* Ground */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-amber-900/20 rounded-full blur-sm -z-10"></div>
          </div>

          {/* Progress to next stage */}
          <div className="w-full max-w-md mt-auto">
            <div className="flex justify-between text-sm font-medium text-slate-500 mb-2">
              <span>{stageName}</span>
              <span>{totalWords} / {nextGoal} كلمة</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (totalWords / nextGoal) * 100)}%` }}
              />
            </div>
            <p className="text-center text-xs text-slate-400 mt-3">{stageDescription}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Watering Status */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex items-center gap-2 mb-4">
              <Droplets className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-slate-800">نظام الري (المراجعة)</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isWilted ? 'bg-amber-100' : 'bg-blue-100'}`}>
                {isWilted ? <CloudRain className="w-6 h-6 text-amber-500" /> : <Droplets className="w-6 h-6 text-blue-500" />}
              </div>
              <div>
                <p className="font-medium text-slate-700">
                  {isWilted ? 'الشجرة عطشانة!' : 'الشجرة مروية ومزهزهة'}
                </p>
                <p className="text-sm text-slate-500">
                  {daysSinceLastReview === 0 ? 'راجعت النهاردة، عاش!' : `آخر مراجعة من ${daysSinceLastReview} أيام.`}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Social Forest */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-slate-800">الغابة المشتركة</h3>
            </div>
            <p className="text-sm text-slate-500 mb-4">شوف أشجار زمايلك ونافسهم!</p>
            
            <div className="space-y-3">
              {socialForest.sort((a, b) => b.words - a.words).map((friend, i) => (
                <motion.div 
                  key={friend.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 text-sm">{friend.name}</p>
                      <p className="text-xs text-slate-500">
                        {friend.stage === 5 ? 'غابة عملاقة' : friend.stage === 4 ? 'شجرة مثمرة' : friend.stage === 3 ? 'شجيرة' : friend.stage === 2 ? 'فسيلة' : 'بذرة'}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-emerald-600 text-sm">{friend.words}</p>
                    <p className="text-xs text-slate-400">كلمة</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
