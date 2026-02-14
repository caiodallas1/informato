
import React from 'react';
import { useStore } from '../store';
import { Package, PenTool, Clock, CheckCircle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Kanban } from './Kanban';

export const Dashboard: React.FC = () => {
  const { getStats, theme } = useStore();
  const stats = getStats();

  const chartData = [ 
    { name: 'Arte', count: stats.ordersByStatus.art_creation }, 
    { name: 'Pagamento', count: stats.ordersByStatus.waiting_payment }, 
    { name: 'Produção', count: stats.ordersByStatus.production }, 
    { name: 'Pronto', count: stats.ordersByStatus.ready } 
  ];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Painel de Controle</h2>
        <div className="text-xs text-gray-500 dark:text-zinc-400 bg-white dark:bg-dark-800 px-3 py-1.5 rounded-full border border-gray-200 dark:border-zinc-700 flex items-center gap-2">
          <Activity size={14} className="text-brand-500" /> Sincronizado agora
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
            { label: 'Criação Arte', count: stats.ordersByStatus.art_creation, color: 'bg-blue-500', icon: PenTool },
            { label: 'Financeiro', count: stats.ordersByStatus.waiting_payment, color: 'bg-zinc-500', icon: Clock },
            { label: 'Em Produção', count: stats.ordersByStatus.production, color: 'bg-orange-500', icon: Package },
            { label: 'Entregues', count: stats.ordersByStatus.ready, color: 'bg-green-500', icon: CheckCircle },
        ].map((item, i) => (
            <div key={i} className="bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center justify-between shadow-sm">
                <div><p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{item.label}</p><p className="text-2xl font-black text-gray-900 dark:text-white">{item.count}</p></div>
                <div className={`p-3 ${item.color} rounded-xl text-white shadow-lg shadow-current/20`}><item.icon size={20} /></div>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-dark-800 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Pedidos por Etapa</h3>
              <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#333' : '#eee'} />
                          <XAxis dataKey="name" stroke={theme === 'dark' ? '#71717a' : '#94a3b8'} axisLine={false} tickLine={false} />
                          <YAxis stroke={theme === 'dark' ? '#71717a' : '#94a3b8'} axisLine={false} tickLine={false} />
                          <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: theme === 'dark' ? '#1f1f1f' : '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                          <Bar dataKey="count" fill="#dc2626" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                  </ResponsiveContainer>
              </div>
          </div>
          <div className="bg-brand-600 rounded-2xl p-6 text-white flex flex-col justify-between shadow-xl">
              <div>
                  <h3 className="text-xl font-black mb-2">Pedidos Mensais</h3>
                  <p className="text-white/60 text-sm">Volume total registrado este mês na plataforma.</p>
              </div>
              <div className="text-6xl font-black">{stats.ordersThisMonth}</div>
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">Informato App Analytics</p>
          </div>
      </div>

      <div className="pt-8">
          <div className="flex items-center gap-4 mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Fluxo de Produção Realtime</h3>
              <div className="flex-1 h-px bg-gray-200 dark:bg-zinc-800"></div>
          </div>
          <Kanban />
      </div>
    </div>
  );
};
