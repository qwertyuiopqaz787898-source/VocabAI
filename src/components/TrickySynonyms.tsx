import { useState } from "react";
import { generateTrickySynonyms } from "../services/ai";
import {
  Loader2,
  Search,
  Lightbulb,
  HelpCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { sounds } from "../utils/sounds";

export default function TrickySynonyms() {
  const [wordsInput, setWordsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!wordsInput.trim()) return;

    setLoading(true);
    setData(null);
    setSelectedAnswer(null);

    try {
      sounds.swoosh();
      const result = await generateTrickySynonyms(wordsInput);
      setData(result);
      sounds.success();
    } catch (error) {
      console.error(error);
      sounds.error();
      alert("حصلت مشكلة، جرب تاني!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lightbulb className="w-8 h-8 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-slate-800">
          التركات والمرادفات 🕵️‍♂️
        </h2>
        <p className="text-slate-500 mb-6">
          بتتلخبط بين كلمتين؟ اكتبهم هنا والذكاء الاصطناعي هيشرحلك الفرق بينهم
          بطريقة متتنسيش مع سؤال امتحان!
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            value={wordsInput}
            onChange={(e) => setWordsInput(e.target.value)}
            placeholder="مثال: rob vs steal, affect vs effect"
            className="flex-1 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-left"
            dir="ltr"
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGenerate}
            disabled={loading || !wordsInput.trim()}
            className="px-6 py-4 bg-amber-500 text-white rounded-xl font-medium hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </motion.button>
        </div>
      </div>

      {data && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Explanation Section */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 mb-4 border-b pb-4">
                الخلاصة 💡
              </h3>
              <p className="text-slate-700 leading-relaxed mb-6">
                {data.explanation}
              </p>

              <div className="space-y-4">
                {data.words.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="bg-slate-50 p-4 rounded-xl border border-slate-100"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="font-bold text-lg text-amber-600"
                        dir="ltr"
                      >
                        {item.word}
                      </span>
                      <span className="text-sm bg-white px-2 py-1 rounded shadow-sm text-slate-600">
                        {item.meaning}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm">{item.usage}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quiz Section */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-6 border-b pb-4">
                <HelpCircle className="w-6 h-6 text-indigo-500" />
                <h3 className="text-xl font-bold text-slate-800">
                  اختبر نفسك 🎯
                </h3>
              </div>

              <p className="text-lg text-slate-800 mb-6 font-medium" dir="ltr">
                {data.quiz.question}
              </p>

              <div className="space-y-3 mb-6" dir="ltr">
                {data.quiz.options.map((option: string, idx: number) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrect = option === data.quiz.correctAnswer;
                  const showResult = selectedAnswer !== null;

                  let btnClass =
                    "w-full text-left p-4 rounded-xl border-2 transition-all ";

                  if (!showResult) {
                    btnClass +=
                      "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50";
                  } else if (isCorrect) {
                    btnClass +=
                      "border-emerald-500 bg-emerald-50 text-emerald-800";
                  } else if (isSelected && !isCorrect) {
                    btnClass += "border-red-500 bg-red-50 text-red-800";
                  } else {
                    btnClass += "border-slate-200 opacity-50";
                  }

                  return (
                    <motion.button
                      whileHover={{ scale: showResult ? 1 : 1.02 }}
                      whileTap={{ scale: showResult ? 1 : 0.98 }}
                      key={idx}
                      onClick={() => {
                        if (!showResult) {
                          setSelectedAnswer(option);
                          if (isCorrect) {
                            sounds.success();
                          } else {
                            sounds.error();
                          }
                        }
                      }}
                      disabled={showResult}
                      className={btnClass}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{option}</span>
                        {showResult && isCorrect && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          </motion.div>
                        )}
                        {showResult && isSelected && !isCorrect && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <XCircle className="w-5 h-5 text-red-500" />
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {selectedAnswer && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, scale: 0.9 }}
                    animate={{ opacity: 1, height: "auto", scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.9 }}
                    className={`p-4 rounded-xl ${selectedAnswer === data.quiz.correctAnswer ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-800"}`}
                  >
                    <p className="font-medium mb-1">
                      {selectedAnswer === data.quiz.correctAnswer
                        ? "إجابة صحيحة! 🎉"
                        : "للأسف إجابة خاطئة! 😅"}
                    </p>
                    <p className="text-sm opacity-90">{data.quiz.explanation}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
