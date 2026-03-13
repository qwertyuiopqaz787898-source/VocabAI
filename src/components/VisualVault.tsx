import { useMentalImages } from '../hooks/useMentalImages';
import { Image as ImageIcon, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function VisualVault() {
  const { images, loading } = useMentalImages();
  
  if (loading) {
    return <div className="text-center py-20">جاري تحميل الصور...</div>;
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-10 h-10 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">مخزن الصور فاضي!</h2>
        <p className="text-slate-500">لسه مفيش صور تم توليدها. ابدأ بتعلم كلمات جديدة!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            مخزن الصور الذهنية المشترك <Sparkles className="w-6 h-6 text-amber-400" />
          </h2>
          <p className="text-slate-500 mt-1">الصور دي متولدة بالذكاء الاصطناعي ومتاحة لكل المتعلمين.</p>
        </div>
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 10 }}
          className="hidden sm:flex items-center justify-center w-16 h-16 bg-indigo-50 rounded-2xl text-indigo-600 font-bold text-xl"
        >
          {images.length}
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -5 }}
            key={image.id}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group hover:shadow-md transition-all"
          >
            <div className="aspect-square w-full overflow-hidden bg-slate-100 relative">
              <img 
                src={image.imageUrl} 
                alt={image.word} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-indigo-600" dir="ltr">{image.word}</h3>
              </div>
              <p className="text-slate-600 font-medium">{image.meaning}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

