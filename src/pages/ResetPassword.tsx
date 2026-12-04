import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { fetchAPI } from '../lib/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const type = searchParams.get('type');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwörter stimmen nicht überein.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const data = await fetchAPI('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, type, newPassword: password })
      });
      
      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate(type === 'admin' ? '/gestao-interna' : '/kundenbereich');
        }, 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Fehler beim Zurücksetzen do Passwords.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="pt-40 pb-20 text-center min-h-screen">
        <h1 className="text-2xl font-bold text-red-500">Ungültiger Link</h1>
        <p className="text-slate-500">Bitte fordern Sie einen neuen Link an.</p>
      </div>
    );
  }

  return (
    <div className="pt-40 pb-20 min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-xl p-8 border border-slate-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="text-brand-blue" size={32} />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Neues Passwort festlegen</h1>
          <p className="text-slate-500 mt-2">Geben Sie Ihr neues Passwort ein.</p>
        </div>

        {success ? (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle2 className="text-green-500" size={48} />
            </div>
            <p className="font-bold text-green-600">Passwort erfolgreich geändert!</p>
            <p className="text-sm text-slate-500">Sie werden in Kürze zum Login weitergeleitet...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Neues Passwort</label>
              <input 
                required
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Passwort bestätigen</label>
              <input 
                required
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-500 text-xs font-bold bg-red-50 p-3 rounded-lg">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              {isLoading ? 'Wird gespeichert...' : 'Passwort speichern'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
