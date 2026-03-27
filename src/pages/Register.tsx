import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { motion } from 'motion/react';
import { Mail, Lock, User, UserPlus, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role] = useState<'client'>('client');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      const finalRole = email === 'academy@codezero.ge' ? 'admin' : role;
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        name,
        role: finalRole,
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message || t('Failed to register', 'რეგისტრაცია ვერ მოხერხდა'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-32 pb-24 px-6 bg-brand-bg flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-10 rounded-[40px] shadow-xl border border-black/5 space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-brand-dark tracking-tighter">{t('Join Us', 'შემოგვიერთდით')}</h1>
          <p className="text-brand-muted">{t('Create an account to start your journey', 'შექმენით ანგარიში თქვენი მოგზაურობის დასაწყებად')}</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-brand-dark ml-2">{t('Full Name', 'სრული სახელი')}</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-brand-bg border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-brand-dark ml-2">{t('Email Address', 'ელ-ფოსტა')}</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-brand-bg border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-brand-dark ml-2">{t('Password', 'პაროლი')}</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-brand-bg border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? t('Creating account...', 'ანგარიშის შექმნა...') : <><UserPlus className="w-5 h-5" /> {t('Register', 'რეგისტრაცია')}</>}
          </button>
        </form>

        <div className="text-center">
          <p className="text-brand-muted text-sm">
            {t('Already have an account?', 'უკვე გაქვთ ანგარიში?')}{' '}
            <Link to="/login" className="text-brand-primary font-bold hover:underline">
              {t('Sign in', 'ავტორიზაცია')}
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
