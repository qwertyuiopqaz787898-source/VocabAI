/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { BookOpen, BrainCircuit, Sparkles, Languages, Trophy, Image as ImageIcon, ChevronDown, TreePine, FileText, Gamepad2, LogIn, LogOut, Shield, GraduationCap } from "lucide-react";
import Home from "./components/Home";
import StoryGenerator from "./components/StoryGenerator";
import NewWords from "./components/NewWords";
import TrickySynonyms from "./components/TrickySynonyms";
import Dashboard from "./components/Dashboard";
import VisualVault from "./components/VisualVault";
import GrowthTree from "./components/GrowthTree";
import Passages from "./components/Passages";
import WordGames from "./components/WordGames";
import AdminDashboard from "./components/AdminDashboard";
import AccountSettings from "./components/AccountSettings";
import Curriculum from "./components/Curriculum";
import { useAuth } from "./hooks/useAuth";
import { signInWithGoogle, logout } from "./firebase";
import { motion, AnimatePresence } from "motion/react";
import { sounds } from "./utils/sounds";
import { Settings } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [curriculumWords, setCurriculumWords] = useState<any[]>([]);
  const { user } = useAuth();
  const isAdmin = user?.email === 'qwertyuiopqaz787898@gmail.com';

  const handleTabChange = (tab: string) => {
    if (tab !== activeTab) {
      sounds.tap();
      setActiveTab(tab);
    }
    setShowProfileMenu(false);
  };

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-hidden"
      dir="rtl"
    >
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-indigo-600 text-white shadow-md relative z-30"
      >
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => handleTabChange("home")}
          >
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
            >
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </motion.div>
            <h1 className="text-2xl font-bold tracking-tight">VocabAI</h1>
          </motion.div>
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTabChange("home")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                activeTab === "home"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "bg-indigo-700/50 hover:bg-indigo-700 text-white border border-indigo-500/30"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">الرئيسية</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTabChange("passages")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                activeTab === "passages"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "bg-indigo-700/50 hover:bg-indigo-700 text-white border border-indigo-500/30"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">قطع الفهم</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTabChange("curriculum")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                activeTab === "curriculum"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "bg-indigo-700/50 hover:bg-indigo-700 text-white border border-indigo-500/30"
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span className="hidden sm:inline">منهج تالتة ثانوي</span>
            </motion.button>

            {user ? (
              <div className="relative border-r border-indigo-500/50 pr-4 mr-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  <img 
                    src={user.photoURL || ""} 
                    alt={user.displayName || "User"} 
                    className="w-8 h-8 rounded-full border-2 border-indigo-400 shadow-sm" 
                    referrerPolicy="no-referrer" 
                  />
                  <ChevronDown className={`w-4 h-4 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowProfileMenu(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                      >
                        <div className="p-3 border-b border-slate-50">
                          <p className="text-xs text-slate-400 mb-1">مرحباً بك</p>
                          <p className="text-sm font-bold text-slate-800 truncate">{user.displayName}</p>
                        </div>
                        <div className="p-2">
                          <button
                            onClick={() => handleTabChange("account")}
                            className="w-full flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors text-sm font-medium"
                          >
                            <Settings className="w-4 h-4" />
                            <span>إعدادات الحساب</span>
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleTabChange("admin")}
                              className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors text-sm font-medium"
                            >
                              <Shield className="w-4 h-4" />
                              <span>لوحة التحكم</span>
                            </button>
                          )}
                          <button
                            onClick={() => { sounds.swoosh(); logout(); setShowProfileMenu(false); }}
                            className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors text-sm font-medium"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>تسجيل الخروج</span>
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="border-r border-indigo-500/50 pr-4 mr-2">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { sounds.click(); signInWithGoogle(); }} 
                  className="flex items-center gap-2 bg-white text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors text-sm font-medium shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">تسجيل الدخول</span>
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </motion.header>

      {/* Navigation */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm"
      >
        <div className="max-w-5xl mx-auto px-4 flex overflow-x-auto hide-scrollbar">
          {[
            { id: "games", icon: Gamepad2, label: "ألعاب الكلمات", color: "text-indigo-600" },
            { id: "tree", icon: TreePine, label: "شجرة التطور", color: "text-emerald-600" },
            { id: "story", icon: BookOpen, label: "قصص الكلمات", color: "text-indigo-600" },
            { id: "vault", icon: ImageIcon, label: "الصور الذهنية", color: "text-indigo-600" },
            { id: "newWords", icon: BrainCircuit, label: "كلمات جديدة للتعلم", color: "text-indigo-600" },
            { id: "synonyms", icon: Languages, label: "التركات والمرادفات", color: "text-indigo-600" }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ backgroundColor: "rgba(248, 250, 252, 1)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium whitespace-nowrap transition-colors relative ${
                activeTab === tab.id
                  ? `border-indigo-600 ${tab.color}`
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-indigo-600"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
            transition={{ duration: 0.3, type: "spring", bounce: 0.2 }}
          >
            {activeTab === "home" && <Home onNavigate={handleTabChange} />}
            {activeTab === "games" && <WordGames curriculumWords={curriculumWords} />}
            {activeTab === "passages" && <Passages />}
            {activeTab === "tree" && <GrowthTree />}
            {activeTab === "story" && <StoryGenerator />}
            {activeTab === "vault" && <VisualVault />}
            {activeTab === "newWords" && <NewWords />}
            {activeTab === "synonyms" && <TrickySynonyms />}
            {activeTab === "curriculum" && <Curriculum onWordsUpdate={setCurriculumWords} onNavigate={handleTabChange} />}
            {activeTab === "admin" && <AdminDashboard />}
            {activeTab === "account" && <AccountSettings />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
