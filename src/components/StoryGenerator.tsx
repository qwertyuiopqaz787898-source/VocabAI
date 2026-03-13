import { useState } from "react";
import {
  generateStory,
  generateWordImage,
  generateStoryAudio,
} from "../services/ai";
import { useFlashcards } from "../hooks/useFlashcards";
import { Loader2, Sparkles, PlusCircle, CheckCircle2, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../hooks/useAuth";
import { signInWithGoogle } from "../firebase";
import { sounds } from "../utils/sounds";

export default function StoryGenerator() {
  const { user } = useAuth();
  const [wordsInput, setWordsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [storyData, setStoryData] = useState<any>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [wordImages, setWordImages] = useState<Record<string, string>>({});
  const [addedToFlashcards, setAddedToFlashcards] = useState(false);

  const { addCards } = useFlashcards();

  const handleGenerate = async () => {
    if (!wordsInput.trim()) return;

    setLoading(true);
    setStoryData(null);
    setAudioUrl(null);
    setWordImages({});
    setAddedToFlashcards(false);

    const wordsList = wordsInput
      .split(/[\n,]+/)
      .map((w) => w.trim())
      .filter(Boolean);

    try {
      sounds.swoosh();
      const data = await generateStory(wordsList);
      setStoryData(data);
      sounds.success();

      // Generate audio in background
      if (data.story) {
        generateStoryAudio(data.story).then((url) => {
          if (url) setAudioUrl(url);
        });
      }

      // Generate images in background
      if (data.vocabulary) {
        data.vocabulary.forEach(async (item: any) => {
          const imgUrl = await generateWordImage(item.word, item.meaning);
          if (imgUrl) {
            setWordImages((prev) => ({ ...prev, [item.word]: imgUrl }));
          }
        });
      }
    } catch (error) {
      console.error(error);
      sounds.error();
      alert("حصلت مشكلة واحنا بنألف القصة، جرب تاني!");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToFlashcards = () => {
    if (!storyData?.vocabulary || !user) return;

    const newCards = storyData.vocabulary.map((item: any) => ({
      word: item.word,
      meaning: item.meaning,
      example: item.example,
      imageUrl: wordImages[item.word],
    }));

    addCards(newCards);
    sounds.celebration();
    setAddedToFlashcards(true);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-4 text-slate-800">
          ألف قصة بكلماتك الصعبة ✍️
        </h2>
        <p className="text-slate-500 mb-4 text-sm">
          اكتب الكلمات اللي بتنساها (افصل بينهم بفاصلة أو سطر جديد)، والذكاء
          الاصطناعي هيألفلك قصة تفكرك بيهم!
        </p>

        <textarea
          value={wordsInput}
          onChange={(e) => setWordsInput(e.target.value)}
          placeholder="مثال: gloomy, inevitable, procrastinate..."
          className="w-full h-32 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none mb-4 text-left"
          dir="ltr"
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={loading || !wordsInput.trim()}
          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
          {loading ? "بنألف القصة..." : "ألف القصة دلوقتي"}
        </motion.button>
      </div>

      {storyData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Story Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">
                  القصة بتاعتك 📖
                </h3>
                {audioUrl && (
                  <audio controls src={audioUrl} className="h-10 w-48" />
                )}
              </div>
              <div className="prose prose-slate prose-lg max-w-none text-slate-700 leading-relaxed">
                {storyData.story
                  .split("\n")
                  .map((paragraph: string, i: number) => (
                    <p key={`para-${i}`}>{paragraph}</p>
                  ))}
              </div>
            </div>
          </div>

          {/* Vocabulary Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">الكلمات 📝</h3>
              {!user ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { sounds.click(); signInWithGoogle(); }}
                  className="text-sm flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium transition-colors bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                >
                  <LogIn className="w-4 h-4" />
                  سجل دخول للحفظ
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: addedToFlashcards ? 1 : 1.05 }}
                  whileTap={{ scale: addedToFlashcards ? 1 : 0.95 }}
                  onClick={handleAddToFlashcards}
                  disabled={addedToFlashcards}
                  className={`text-sm flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    addedToFlashcards
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  {addedToFlashcards ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle2 className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  {addedToFlashcards ? "تم الإضافة" : "ضيف للمراجعة"}
                </motion.button>
              )}
            </div>

            {storyData.vocabulary.map((item: any, index: number) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                key={index}
                className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 overflow-hidden"
              >
                {wordImages[item.word] ? (
                  <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-slate-100">
                    <img
                      src={wordImages[item.word]}
                      alt={item.word}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : (
                  <div className="w-full h-32 mb-3 rounded-lg bg-slate-50 flex items-center justify-center border border-dashed border-slate-200">
                    <div className="flex flex-col items-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mb-2" />
                      <span className="text-xs">بنرسم الصورة...</span>
                    </div>
                  </div>
                )}
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-lg text-indigo-600" dir="ltr">
                    {item.word}
                  </h4>
                  <span className="text-sm font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                    {item.meaning}
                  </span>
                </div>
                <p className="text-sm text-slate-500 italic" dir="ltr">
                  "{item.example}"
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
