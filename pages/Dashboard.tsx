
import React from 'react';
import { useStore } from '../store';
import { Package, PenTool, Clock, CheckCircle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const { getStats, theme } = useStore();
  const stats = getStats();

  const data = [ 
    { name: 'Arte', count: stats.ordersByStatus.art_creation }, 
    { name: 'Pagamento', count: stats.ordersByStatus.waiting_payment }, 
    { name: 'Produção', count: stats.ordersByStatus.production }, 
    { name: 'Pronto', count: stats.ordersByStatus.ready } 
  ];

  return (
    <div className="space-y-10 pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
        <div className="text-xs text-gray-500 dark:text-zinc-400 bg-white dark:bg-dark-800 px-3 py-1.5 rounded-full border border-gray-200 dark:border-zinc-700 flex items-center gap-2">
          <Activity size={14} className="text-brand-500" /> Atualizado agora
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center justify-between shadow-sm">
            <div><p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Arte</p><p className="text-2xl font-black text-gray-900 dark:text-white">{stats.ordersByStatus.art_creation}</p></div>
            <div className="p-3 bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/20"><PenTool size={20} /></div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center justify-between shadow-sm">
            <div><p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Financeiro</p><p className="text-2xl font-black text-gray-900 dark:text-white">{stats.ordersByStatus.waiting_payment}</p></div>
            <div className="p-3 bg-zinc-500 rounded-xl text-white shadow-lg shadow-zinc-500/20"><Clock size={20} /></div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center justify-between shadow-sm">
            <div><p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Produção</p><p className="text-2xl font-black text-gray-900 dark:text-white">{stats.ordersByStatus.production}</p></div>
            <div className="p-3 bg-orange-500 rounded-xl text-white shadow-lg shadow-orange-500/20"><Package size={20} /></div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center justify-between shadow-sm">
            <div><p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Entregas</p><p className="text-2xl font-black text-gray-900 dark:text-white">{stats.ordersByStatus.ready}</p></div>
            <div className="p-3 bg-green-500 rounded-xl text-white shadow-lg shadow-green-500/20"><CheckCircle size={20} /></div>
        </div>
      </div>

      <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Pedidos por Etapa</h3>
          <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#333' : '#eee'} />
                      <XAxis dataKey="name" stroke={theme === 'dark' ? '#71717a' : '#94a3b8'} />
                      <YAxis stroke={theme === 'dark' ? '#71717a' : '#94a3b8'} />
                      <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1f1f1f' : '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="count" fill="#dc2626" radius={[6, 6, 0, 0]} />
                  </BarChart>
              </ResponsiveContainer>
          </div>
      </div>
    </div>
  );
};
