import { useActivity } from '../hooks/useActivity';
import { Flame, CalendarDays } from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { activity, getTodayScore } = useActivity();
  const todayScore = getTodayScore();

  // Generate Heatmap Data (Last 28 days)
  const today = new Date();
  const heatmapDays = Array.from({ length: 28 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (27 - i));
    const dateStr = d.toISOString().split('T')[0];
    return {
      date: dateStr,
      count: activity[dateStr] || 0,
    };
  });

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-slate-100';
    if (count < 5) return 'bg-indigo-200';
    if (count < 15) return 'bg-indigo-400';
    if (count < 30) return 'bg-indigo-600';
    return 'bg-indigo-800';
  };

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-sm text-white flex items-center justify-between col-span-2"
        >
          <div>
            <p className="text-indigo-100 font-medium mb-1">كلمات حفظتها النهاردة</p>
            <h3 className="text-4xl font-bold">{todayScore}</h3>
          </div>
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm"
          >
            <Flame className="w-8 h-8 text-yellow-300" />
          </motion.div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-3"
        >
          <div className="flex items-center gap-2 mb-6 border-b pb-4">
            <CalendarDays className="w-6 h-6 text-emerald-500" />
            <h2 className="text-xl font-bold text-slate-800">خريطة الإنتاجية 📈</h2>
          </div>
          
          <p className="text-sm text-slate-500 mb-4">نشاطك في الحفظ والمراجعة آخر 28 يوم:</p>
          
          <div className="grid grid-cols-7 gap-2" dir="ltr">
            {heatmapDays.map((day, i) => (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.02 }}
                key={day.date}
                title={`${day.date}: ${day.count} words`}
                className={`aspect-square rounded-md ${getHeatmapColor(day.count)} transition-colors hover:ring-2 hover:ring-offset-1 hover:ring-indigo-400 cursor-help`}
              />
            ))}
          </div>
          
          <div className="flex items-center justify-between mt-6 text-xs text-slate-500" dir="ltr">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-slate-100"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-200"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-400"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-600"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-800"></div>
            </div>
            <span>More</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
