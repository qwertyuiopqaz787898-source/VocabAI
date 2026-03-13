import { motion } from 'motion/react';
import { Sparkles, BookOpen, BrainCircuit, Trophy, FileText, Gamepad2, Zap, Star, Users, ShieldCheck } from 'lucide-react';
import { sounds } from '../utils/sounds';

export default function Home({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const features = [
    {
      id: 'passages',
      title: 'قطع الفهم الذكية',
      desc: 'تدرب على قطع فهم حقيقية مع إمكانية ترجمة أي كلمة بضغطة واحدة.',
      icon: <FileText className="w-8 h-8 text-indigo-500" />,
      color: 'bg-indigo-50',
      delay: 0.1
    },
    {
      id: 'games',
      title: 'ألعاب الكلمات',
      desc: 'ثبت كلماتك من خلال ألعاب تفاعلية زي الفلاش كاردز، التوصيل، والإملاء.',
      icon: <Gamepad2 className="w-8 h-8 text-emerald-500" />,
      color: 'bg-emerald-50',
      delay: 0.2
    },
    {
      id: 'story',
      title: 'قصص الكلمات',
      desc: 'حول كلماتك لقصص ممتعة بيولدها الذكاء الاصطناعي عشان متنسهاش أبداً.',
      icon: <BookOpen className="w-8 h-8 text-amber-500" />,
      color: 'bg-amber-50',
      delay: 0.3
    },
    {
      id: 'vault',
      title: 'الصور الذهنية',
      desc: 'اربط الكلمة بصورة بيولدها الذكاء الاصطناعي عشان تثبت في الذاكرة البصرية.',
      icon: <Star className="w-8 h-8 text-purple-500" />,
      color: 'bg-purple-50',
      delay: 0.4
    }
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-indigo-600 text-white p-8 md:p-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="inline-block mb-6"
          >
            <Sparkles className="w-16 h-16 text-yellow-300" />
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            اتعلم إنجليزي بذكاء <br /> مش بمجهود جبار!
          </h1>
          <p className="text-xl text-indigo-100 mb-10 leading-relaxed">
            VocabAI هو رفيقك الذكي في رحلة الثانوية العامة. بنحول الكلمات الصعبة لقصص، صور، وألعاب ممتعة عشان تثبت في دماغك للأبد.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { sounds.tap(); onNavigate('passages'); }}
              className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-900/20"
            >
              ابدأ بقطع الفهم
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { sounds.tap(); onNavigate('games'); }}
              className="px-8 py-4 bg-indigo-500 text-white rounded-2xl font-bold text-lg border border-indigo-400/50"
            >
              جرب الألعاب
            </motion.button>
          </div>
        </motion.div>

        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'كلمة مشتركة', value: '500+', icon: <Users className="w-5 h-5" /> },
          { label: 'قصة مولدة', value: '1000+', icon: <BookOpen className="w-5 h-5" /> },
          { label: 'تحدي يومي', value: '365', icon: <Zap className="w-5 h-5" /> },
          { label: 'طالب متفوق', value: '2000+', icon: <Trophy className="w-5 h-5" /> },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-slate-100 text-center shadow-sm"
          >
            <div className="text-indigo-600 mb-2 flex justify-center">{stat.icon}</div>
            <div className="text-2xl font-black text-slate-800">{stat.value}</div>
            <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </section>

      {/* Features Grid */}
      <section>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">ليه تختار VocabAI؟</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            جمعنا لك كل الأدوات اللي محتاجها عشان تتقن لغة تالتة ثانوي في مكان واحد وبطريقة ممتعة.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
              onClick={() => { sounds.tap(); onNavigate(f.id); }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className={`w-16 h-16 rounded-2xl ${f.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">
                {f.title}
                {f.id === 'passages' && <span className="mr-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">100 قطعة</span>}
              </h3>
              <p className="text-slate-500 leading-relaxed mb-6">{f.desc}</p>
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
                اكتشف المزيد <ChevronRight className="w-4 h-4" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>


      {/* Trust Badge */}
      <section className="text-center">
        <div className="inline-flex items-center gap-3 bg-slate-100 px-6 py-3 rounded-2xl text-slate-600 font-medium">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          تحت إشراف نخبة من مدرسي اللغة الإنجليزية
        </div>
      </section>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}
