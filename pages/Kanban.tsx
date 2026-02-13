
import React, { useState } from 'react';
import { useStore } from '../store';
import { Order, OrderStatus } from '../types';
import { Calendar, ExternalLink, X, Eye, FileText, Paperclip } from 'lucide-react';

const COLUMNS: { id: OrderStatus; label: string; color: string }[] = [
  { id: 'art_creation', label: 'Criação de Arte', color: 'border-blue-500' },
  { id: 'waiting_payment', label: 'Aguardando Pagamento', color: 'border-yellow-500' },
  { id: 'production', label: 'Em Produção', color: 'border-orange-500' },
  { id: 'ready', label: 'Pronto / Entrega', color: 'border-green-500' }
];

export const Kanban: React.FC = () => {
  const { orders, updateOrderStatus, user } = useStore();
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'mine'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const parseDateLocal = (dateStr: string | undefined): Date | null => {
      if (!dateStr) return null;
      if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const [y, m, d] = dateStr.split('-').map(Number);
          return new Date(y, m - 1, d);
      }
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? null : d;
  };

  const handleDragStart = (e: React.DragEvent, orderId: string) => {
    setDraggedOrderId(orderId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: OrderStatus) => {
    e.preventDefault();
    if (draggedOrderId) {
      updateOrderStatus(draggedOrderId, status);
      setDraggedOrderId(null);
    }
  };

  const displayedOrders = filterMode === 'all' 
    ? orders 
    : orders.filter(o => o.responsibleId === user?.id); 

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fluxo de Produção</h2>
        
        <div className="flex bg-white dark:bg-dark-800 p-1 rounded-lg border border-gray-200 dark:border-zinc-700">
            <button 
                onClick={() => setFilterMode('all')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterMode === 'all' ? 'bg-brand-600 text-white shadow-md' : 'text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white'}`}
            >
                Visão Geral
            </button>
            <button 
                onClick={() => setFilterMode('mine')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterMode === 'mine' ? 'bg-brand-600 text-white shadow-md' : 'text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white'}`}
            >
                Meus Pedidos
            </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        <div className="flex h-full min-w-[1000px] gap-4 pb-4">
          {COLUMNS.map(column => (
            <div 
              key={column.id}
              className="flex-1 flex flex-col bg-gray-100 dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-zinc-700 min-w-[280px]"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className={`p-4 border-b-2 ${column.color} bg-white dark:bg-dark-900/50 rounded-t-xl flex justify-between items-center`}>
                <h3 className="font-bold text-gray-800 dark:text-white text-sm">{column.label}</h3>
                <span className="bg-gray-200 dark:bg-zinc-800 px-2 py-0.5 rounded text-[10px] text-gray-600 dark:text-zinc-400 font-bold">
                  {displayedOrders.filter(o => o.status === column.id).length}
                </span>
              </div>
              
              <div className="p-3 flex-1 overflow-y-auto space-y-3">
                {displayedOrders
                  .filter(o => o.status === column.id)
                  .map(order => {
                    const deadlineDate = parseDateLocal(order.deadline);
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    
                    let daysLeft = 0;
                    let isLate = false;
                    
                    if (deadlineDate) {
                        daysLeft = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
                        isLate = daysLeft < 0;
                    }
                    
                    return (
                        <div
                        key={order.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, order.id)}
                        className={`
                            bg-white dark:bg-dark-900 rounded-lg border border-gray-200 dark:border-zinc-700 cursor-move shadow-sm hover:shadow-md hover:border-brand-500/50 transition-all
                            ${draggedOrderId === order.id ? 'opacity-50' : 'opacity-100'}
                            group relative overflow-hidden
                        `}
                        >
                        <div className={`h-1 w-full ${isLate ? 'bg-red-600' : (deadlineDate && daysLeft <= 2) ? 'bg-orange-500' : 'bg-transparent'}`} />

                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <span className="font-bold text-gray-900 dark:text-white text-xs truncate flex-1 pr-6">{order.clientName}</span>
                                <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono">#{order.id.slice(0,4)}</span>
                            </div>
                            
                            <div className={`flex items-center gap-1.5 text-[10px] mb-3 font-bold ${isLate ? 'text-red-600' : (deadlineDate && daysLeft <= 2) ? 'text-orange-500' : 'text-gray-500 dark:text-zinc-500'}`}>
                                <Calendar size={12} />
                                <span>{deadlineDate ? deadlineDate.toLocaleDateString() : 'Sem prazo'}</span>
                            </div>

                            <p className="text-[11px] text-gray-600 dark:text-zinc-400 line-clamp-2 mb-3">{order.description}</p>
                            
                            <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100 dark:border-zinc-800">
                                <div className="flex items-center gap-2">
                                    {order.blingLink && (
                                        <a href={order.blingLink} target="_blank" rel="noreferrer" title="Abrir no Bling" onClick={(e) => e.stopPropagation()} className="text-brand-500 hover:text-brand-400 transition-colors">
                                            <ExternalLink size={14} />
                                        </a>
                                    )}
                                </div>
                                <button onClick={() => setSelectedOrder(order)} className="text-[10px] text-gray-500 dark:text-zinc-400 hover:text-brand-600 font-bold flex items-center gap-1 bg-gray-50 dark:bg-zinc-800 px-2 py-1 rounded transition-colors">
                                    <Eye size={12} /> Detalhes
                                </button>
                            </div>
                        </div>
                        </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-dark-800 w-full max-w-lg rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-2xl flex flex-col max-h-[90vh] animate-fade-in">
                <div className="p-6 border-b border-gray-200 dark:border-zinc-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Detalhes do Pedido #{selectedOrder.id.slice(0,6)}</h3>
                    <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-red-500 dark:hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6 bg-white dark:bg-dark-800">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Cliente</label>
                            <p className="text-gray-900 dark:text-white font-bold">{selectedOrder.clientName}</p>
                            <p className="text-xs text-gray-500 dark:text-zinc-500">{selectedOrder.clientPhone}</p>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Prazo de Entrega</label>
                            <p className="text-gray-900 dark:text-white font-bold">
                                {parseDateLocal(selectedOrder.deadline) ? parseDateLocal(selectedOrder.deadline)!.toLocaleDateString() : 'A definir'}
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Descrição</label>
                        <p className="text-gray-700 dark:text-zinc-300 bg-gray-50 dark:bg-dark-900 p-3 rounded-lg border border-gray-100 dark:border-zinc-700 mt-1 text-sm">
                            {selectedOrder.description}
                        </p>
                    </div>

                    <div>
                        <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest block mb-2">Produtos</label>
                        <div className="space-y-2">
                            {selectedOrder.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between bg-gray-50 dark:bg-dark-900 p-3 rounded border border-gray-100 dark:border-zinc-700">
                                    <span className="text-gray-800 dark:text-zinc-200 text-sm">{item.name}</span>
                                    <span className="text-brand-600 font-bold">x{item.quantity}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {selectedOrder.blingLink && (
                        <a href={selectedOrder.blingLink} target="_blank" rel="noreferrer" className="block w-full text-center bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-brand-600/20">
                            Abrir no Bling
                        </a>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
