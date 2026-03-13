import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { User, Mail, Shield, Key, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { updateProfile, updatePassword } from 'firebase/auth';
import { auth } from '../firebase';
import { sounds } from '../utils/sounds';

export default function AccountSettings() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    setLoading(true);
    setMessage(null);
    try {
      await updateProfile(auth.currentUser, { displayName });
      sounds.success();
      setMessage({ type: 'success', text: 'تم تحديث الاسم بنجاح!' });
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء تحديث الاسم.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'كلمات السر غير متطابقة.' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'كلمة السر يجب أن تكون 6 أحرف على الأقل.' });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      await updatePassword(auth.currentUser, newPassword);
      sounds.success();
      setMessage({ type: 'success', text: 'تم تغيير كلمة السر بنجاح!' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        setMessage({ type: 'error', text: 'يرجى تسجيل الخروج والدخول مرة أخرى لتغيير كلمة السر (إجراء أمني).' });
      } else if (user?.providerData[0]?.providerId === 'google.com') {
        setMessage({ type: 'error', text: 'لا يمكن تغيير كلمة السر لمستخدمي جوجل من هنا. يرجى تغييرها من إعدادات حساب جوجل.' });
      } else {
        setMessage({ type: 'error', text: 'حدث خطأ أثناء تغيير كلمة السر.' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">إعدادات الحساب</h2>
        <p className="text-slate-500">إدارة بياناتك الشخصية وأمان حسابك.</p>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl mb-6 flex items-center gap-3 ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="font-medium">{message.text}</p>
        </motion.div>
      )}

      <div className="space-y-6">
        {/* Profile Info */}
        <section className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">البيانات الشخصية</h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 mr-1">الاسم بالكامل</label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  placeholder="أدخل اسمك"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 mr-1">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={user.email || ''}
                  disabled
                  className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-slate-400 mt-2 mr-1">لا يمكن تغيير البريد الإلكتروني المرتبط بالحساب.</p>
            </div>

            <button
              type="submit"
              disabled={loading || displayName === user.displayName}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-3 rounded-xl font-bold transition-all shadow-md shadow-indigo-200"
            >
              <Save className="w-5 h-5" />
              حفظ التغييرات
            </button>
          </form>
        </section>

        {/* Security */}
        <section className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">الأمان وكلمة السر</h3>
          </div>

          {user.providerData[0]?.providerId === 'google.com' ? (
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-amber-800 text-sm">
              أنت مسجل الدخول باستخدام حساب جوجل. يمكنك إدارة كلمة السر الخاصة بك من خلال إعدادات حساب جوجل.
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 mr-1">كلمة السر الجديدة</label>
                <div className="relative">
                  <Key className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 mr-1">تأكيد كلمة السر</label>
                <div className="relative">
                  <Key className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !newPassword}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white py-3 rounded-xl font-bold transition-all shadow-md"
              >
                تحديث كلمة السر
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
