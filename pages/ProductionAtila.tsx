
import React, { useState, useEffect } from 'react';
import { useStore, getBrazilTime } from '../store';
import { Package, CheckCircle, AlertTriangle, MessageSquare, Play, X, Clock, User as UserIcon, Send, Info, Palette } from 'lucide-react';
import { Order, ChatMessage } from '../types';

const OrderCard: React.FC<{ order: Order; onSelect: (order: Order) => void }> = ({ order, onSelect }) => (
  <div 
      onClick={() => onSelect(order)}
      className={`bg-white dark:bg-dark-800 p-5 rounded-3xl border-2 transition-all cursor-pointer shadow-sm relative overflow-hidden group hover:scale-[1.02] active:scale-95
          ${order.isUrgent ? 'border-red-600 animate-pulse-red bg-red-50 dark:bg-red-900/10' : 'border-gray-100 dark:border-zinc-700'}
      `}
  >
      {order.isUrgent && <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl z-10">URGENTE</div>}
      
      <div className="flex gap-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700">
            {order.attachments?.[0]?.url ? (
                <img src={order.attachments[0].url} className="w-full h-full object-cover" />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-zinc-700"><Palette size={24}/></div>
            )}
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
              <div>
                <h4 className="font-black text-gray-900 dark:text-white truncate leading-none mb-1 uppercase tracking-tight">{order.clientName}</h4>
                <p className="text-[10px] text-brand-600 font-bold flex items-center gap-1">
                    <UserIcon size={10} /> {order.responsibleName?.split(' ')[0]}
                </p>
              </div>
              <div className="flex justify-between items-center mt-2">
                  <span className="text-[10px] font-black text-gray-400 font-mono">#{order.id.slice(0,4)}</span>
                  <span className="text-[10px] text-gray-900 dark:text-zinc-400 font-black bg-gray-100 dark:bg-dark-900 px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <Clock size={10}/> {order.deadlineTime || '--:--'}
                  </span>
              </div>
          </div>
      </div>
  </div>
);

export const ProductionAtila: React.FC = () => {
  const { orders, updateOrderStatus, messages, addMessage, toggleUrgency, user, logout } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [chatInput, setChatInput] = useState('');

  const myOrders = orders.filter(o => o.targetProducer === 'atila');

  const columns = [
    { id: 'waiting_production', label: 'Novos', icon: Package, color: 'text-blue-500' },
    { id: 'production', label: 'Produzindo', icon: Play, color: 'text-orange-500' },
    { id: 'pending', label: 'Pendências', icon: AlertTriangle, color: 'text-red-500' },
    { id: 'ready', label: 'Prontos', icon: CheckCircle, color: 'text-green-500' }
  ];

  const handleSendChat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim() || !selectedOrder || !user) return;
      addMessage({
          id: Date.now().toString(),
          chatId: selectedOrder.chatId,
          userId: user.id,
          userName: user.name,
          content: chatInput,
          timestamp: getBrazilTime().toISOString()
      });
      setChatInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 p-4 md:p-8 font-sans transition-colors duration-300">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
              <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Sublimação (Estamparia)</h1>
              <p className="text-sm font-bold text-brand-600">Horário SP: {getBrazilTime().toLocaleTimeString()}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white dark:bg-dark-900 px-6 py-3 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm flex flex-col items-end">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Seu Átila</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">{user?.name}</span>
            </div>
            <button onClick={logout} className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">SAIR</button>
          </div>
      </header>

      <div className="flex gap-6 overflow-x-auto pb-6 h-[calc(100vh-200px)] snap-x">
          {columns.map(col => (
              <div key={col.id} className="flex-1 min-w-[320px] max-w-[400px] flex flex-col bg-gray-100 dark:bg-dark-900/50 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 overflow-hidden snap-start shadow-inner">
                  <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-dark-900">
                      <h3 className={`font-black uppercase text-xs tracking-widest flex items-center gap-3 ${col.color}`}>
                          <div className={`w-3 h-3 rounded-full bg-current ${col.id === 'production' ? 'animate-pulse' : ''}`} />
                          {col.label}
                      </h3>
                      <span className="bg-gray-100 dark:bg-zinc-800 px-4 py-1.5 rounded-full text-[10px] font-black text-gray-600 dark:text-zinc-400 border border-gray-200 dark:border-zinc-700">
                          {myOrders.filter(o => o.status === col.id).length}
                      </span>
                  </div>
                  <div className="p-4 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
                      {myOrders.filter(o => o.status === col.id).map(order => <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />)}
                  </div>
              </div>
          ))}
      </div>

      {selectedOrder && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[200] p-4">
              <div className="bg-white dark:bg-dark-800 w-full max-w-6xl h-[92vh] rounded-[3rem] border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden animate-fade-in shadow-2xl">
                  <div className="p-8 bg-gray-50 dark:bg-dark-900 flex justify-between items-center border-b border-gray-200 dark:border-zinc-700">
                      <div>
                          <h3 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">{selectedOrder.clientName}</h3>
                          <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mt-1 flex items-center gap-2">
                              Responsável: {selectedOrder.responsibleName}
                          </p>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="p-3 hover:bg-red-500 hover:text-white rounded-full transition-all text-gray-400"><X size={32} /></button>
                  </div>

                  <div className="flex-1 flex overflow-hidden">
                      <div className="flex-1 p-10 overflow-y-auto space-y-10 custom-scrollbar">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              <button onClick={() => updateOrderStatus(selectedOrder.id, 'production')} className="bg-orange-600 hover:bg-orange-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 transition-all active:scale-95 shadow-xl shadow-orange-600/20"><Play size={24}/> INICIAR PRODUÇÃO</button>
                              <button onClick={() => updateOrderStatus(selectedOrder.id, 'pending')} className="bg-red-600 hover:bg-red-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 transition-all active:scale-95 shadow-xl shadow-red-600/20"><AlertTriangle size={24}/> PENDÊNCIA</button>
                              <button onClick={() => updateOrderStatus(selectedOrder.id, 'ready')} className="bg-green-600 hover:bg-green-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 transition-all active:scale-95 shadow-xl shadow-green-600/20"><CheckCircle size={24}/> FINALIZAR</button>
                          </div>

                          <div className="bg-gray-50 dark:bg-dark-900/50 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-700">
                              <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Info size={14}/> Instruções de Arte</h5>
                              <p className="text-2xl font-medium text-gray-800 dark:text-zinc-200 leading-relaxed italic">"{selectedOrder.description}"</p>
                          </div>

                          <div className="space-y-4">
                              <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Lista de Itens</h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {selectedOrder.items.map((it, idx) => (
                                      <div key={idx} className="flex justify-between items-center bg-gray-50 dark:bg-dark-950 p-6 rounded-3xl border border-gray-200 dark:border-zinc-800">
                                          <span className="font-black text-xl text-gray-900 dark:text-white uppercase tracking-tight">{it.name}</span>
                                          <span className="bg-brand-600 text-white px-6 py-2 rounded-2xl font-black text-xl shadow-lg">x{it.quantity}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {selectedOrder.attachments.length > 0 && (
                            <div className="grid grid-cols-3 gap-6">
                                {selectedOrder.attachments.map(att => (
                                    <div key={att.id} className="rounded-[2rem] overflow-hidden border border-gray-200 dark:border-zinc-700 aspect-square">
                                        <img src={att.url} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                          )}
                      </div>

                      <div className="w-96 bg-gray-50 dark:bg-dark-900 border-l border-gray-200 dark:border-zinc-700 flex flex-col">
                          <div className="p-6 border-b border-gray-200 dark:border-zinc-700 font-black text-[10px] tracking-widest uppercase flex items-center justify-between text-gray-400 bg-white dark:bg-dark-950">
                             <div className="flex items-center gap-2"><MessageSquare size={16} className="text-brand-600"/> Conversa Interna</div>
                             <button onClick={() => toggleUrgency(selectedOrder.id)} className={`px-3 py-1 rounded-full text-[9px] font-black transition-all border ${selectedOrder.isUrgent ? 'bg-red-600 border-red-600 text-white animate-pulse' : 'bg-transparent border-gray-300 dark:border-zinc-700 text-gray-500 hover:bg-red-500 hover:text-white hover:border-red-500'}`}>
                                 {selectedOrder.isUrgent ? 'URGENTE!' : 'POR URGÊNCIA'}
                             </button>
                          </div>
                          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white dark:bg-dark-900 custom-scrollbar">
                              {messages.filter(m => m.chatId === selectedOrder.chatId).map(m => (
                                  <div key={m.id} className={`flex flex-col ${m.userId === user?.id ? 'items-end' : 'items-start'}`}>
                                      <span className="text-[9px] text-gray-400 font-black mb-1 px-1 uppercase">{m.userName?.split(' ')[0]}</span>
                                      <div className={`p-4 rounded-2xl text-xs font-medium max-w-[90%] shadow-sm ${m.userId === user?.id ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-zinc-200 rounded-tl-none'}`}>
                                          {m.content}
                                      </div>
                                  </div>
                              ))}
                          </div>
                          <form onSubmit={handleSendChat} className="p-6 bg-white dark:bg-dark-900 border-t border-gray-100 dark:border-zinc-800 flex gap-2">
                              <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Escreva aqui..." className="flex-1 bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-xs text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600" />
                              <button type="submit" className="bg-brand-600 p-4 rounded-2xl text-white shadow-lg transition-all active:scale-95"><Send size={20}/></button>
                          </form>
                      </div>
                  </div>
              </div>
          </div>
      )}

      <style>{`
        @keyframes pulse-red {
          0%, 100% { border-color: #dc2626; box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
          50% { border-color: transparent; box-shadow: 0 0 20px 4px rgba(220, 38, 38, 0.2); }
        }
        .animate-pulse-red { animation: pulse-red 1.5s infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e1e; }
      `}</style>
    </div>
  );
};
