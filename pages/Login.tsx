
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { User, Lock, Loader2 } from 'lucide-react';

interface LoginProps {
    onClientPortal: () => void;
}

export const Login: React.FC<LoginProps> = ({ onClientPortal }) => {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('last_email');
    if (savedEmail) {
        setEmail(savedEmail);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const err = await login(email);
    if (err) {
        setError(err);
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-brand-900/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl"></div>

      <div className="bg-dark-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-zinc-700 z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-brand-900/50 group hover:rotate-6 transition-transform">
            <span className="text-3xl font-bold text-white">I</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Informato App</h2>
          <p className="text-zinc-400">Sistema Exclusivo para Equipe</p>
        </div>

        {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm text-center mb-4 animate-shake">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Email Corporativo</label>
            <div className="relative">
                <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-900 border border-zinc-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition-all"
                placeholder="seu@informato.com"
                />
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-lg shadow-brand-900/40 flex items-center justify-center gap-2 active:scale-95"
          >
            {loading ? (
                <>
                    <Loader2 className="animate-spin" size={20} />
                    Verificando...
                </>
            ) : (
                <>
                    Acessar Sistema
                    <Lock size={16} />
                </>
            )}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-zinc-700">
            <button 
                onClick={onClientPortal}
                className="w-full text-zinc-500 hover:text-brand-500 text-sm py-2 transition-colors flex items-center justify-center gap-2"
            >
                Acesso Externo (Cliente)
            </button>
        </div>
      </div>
    </div>
  );
};
