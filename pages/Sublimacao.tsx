
import React from 'react';
import { useStore } from '../store';
import { Truck, Clock, Palette, CheckCircle, AlertTriangle } from 'lucide-react';

export const Sublimacao: React.FC = () => {
    const { orders } = useStore();
    const atilaOrders = orders.filter(o => o.targetProducer === 'atila');

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Acompanhamento: Sublimação (Átila)</h2>
                    <p className="text-zinc-500 text-sm">Monitoramento em tempo real dos pedidos na estação de sublimação do Sr. Átila.</p>
                </div>
                <div className="bg-brand-600 text-white px-4 py-2 rounded-2xl font-black text-sm shadow-xl">
                    {atilaOrders.filter(o => o.status !== 'ready').length} ATIVOS
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {atilaOrders.map(order => (
                    <div key={order.id} className={`bg-white dark:bg-dark-800 p-6 rounded-3xl border shadow-sm transition-all ${order.status === 'ready' ? 'border-green-500/20 opacity-60' : 'border-gray-200 dark:border-zinc-700'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight">{order.clientName}</h3>
                            <span className="text-[10px] text-gray-400 font-mono">#{order.id.slice(0,4)}</span>
                        </div>
                        <div className="space-y-3">
                            <div className="bg-gray-50 dark:bg-dark-900 p-3 rounded-xl border border-gray-100 dark:border-zinc-700">
                                <p className="text-xs text-gray-600 dark:text-zinc-400 font-medium line-clamp-2 italic">"{order.description || 'Sem descrição'}"</p>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400 flex items-center gap-1 font-bold uppercase tracking-widest text-[10px]"><Clock size={12}/> Prazo:</span>
                                <span className="text-gray-900 dark:text-white font-bold">{order.deadline ? new Date(order.deadline).toLocaleDateString() : 'A definir'}</span>
                            </div>
                            <div className={`flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${order.status === 'production' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400' : order.status === 'ready' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-zinc-100 text-zinc-500'}`}>
                                {order.status === 'production' ? <><Palette size={14}/> Em Produção</> : order.status === 'ready' ? <><CheckCircle size={14}/> Finalizado</> : <><AlertTriangle size={14}/> Pendente</>}
                            </div>
                        </div>
                    </div>
                ))}
                {atilaOrders.length === 0 && <p className="col-span-full text-center py-20 text-gray-400 font-bold italic">Nenhum pedido atribuído ao Sr. Átila ainda.</p>}
            </div>
        </div>
    );
};
