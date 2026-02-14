
import React, { useState, useEffect } from 'react';
import { useStore, getBrazilTime } from '../store';
import { 
  Package, CheckCircle, AlertTriangle, MessageSquare, Play, X, Clock, 
  User as UserIcon, Send, Search, Info, Calendar as CalendarIcon, 
  History, Palette, Sun, Moon, ChevronLeft, ChevronRight, LayoutDashboard 
} from 'lucide-react';
import { Order, ChatMessage, OrderStatus, AppTheme } from '../types';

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
                <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-zinc-700"><Package size={24}/></div>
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
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg flex items-center gap-1 ${order.status === 'ready' ? 'bg-green-100 text-green-700' : 'bg-gray-100 dark:bg-dark-900 text-gray-900 dark:text-zinc-400'}`}>
                    <Clock size={10}/> {order.deadlineTime || '--:--'}
                  </span>
              </div>
          </div>
      </div>
  </div>
);

export const ProductionDudu: React.FC = () => {
  const { orders, updateOrderStatus, messages, addMessage, toggleUrgency, user, logout, theme, setTheme } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [activeTab, setActiveTab] = useState<'production' | 'calendar' | 'history'>('production');
  
  // Estados do Calendário
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const myOrders = orders.filter(o => o.targetProducer === 'dudu');
  const activeOrders = myOrders.filter(o => o.status !== 'ready');
  const historyOrders = myOrders.filter(o => o.status === 'ready');

  const columns = [
    { id: 'waiting_production', label: 'Novos', icon: Package, color: 'text-blue-500' },
    { id: 'production', label: 'Produzindo', icon: Play, color: 'text-orange-500' },
    { id: 'pending', label: 'Pendências', icon: AlertTriangle, color: 'text-red-500' }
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

  // Lógica do Calendário
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);
    const days = [];

    // Células vazias
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 md:h-32 bg-gray-50/50 dark:bg-dark-950/20 border border-gray-100 dark:border-zinc-800/50 rounded-2xl opacity-20" />);
    }

    // Dias do mês
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayOrders = myOrders.filter(o => o.deadline === dateStr);
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      days.push(
        <div 
          key={d} 
          onClick={() => setSelectedDate(dateStr)}
          className={`h-24 md:h-32 p-3 border-2 rounded-2xl transition-all cursor-pointer group flex flex-col relative
            ${selectedDate === dateStr ? 'border-brand-600 bg-brand-50/10' : 'border-gray-100 dark:border-zinc-800 hover:border-brand-600/30 bg-white dark:bg-dark-800'}
          `}
        >
          <span className={`text-sm font-black ${isToday ? 'bg-brand-600 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-gray-400'}`}>{d}</span>
          <div className="mt-2 space-y-1 overflow-hidden">
            {dayOrders.slice(0, 3).map(o => (
              <div key={o.id} className={`h-1.5 w-full rounded-full ${o.isUrgent ? 'bg-red-600' : 'bg-brand-500'}`} />
            ))}
            {dayOrders.length > 3 && <div className="text-[8px] font-black text-gray-400">+{dayOrders.length - 3} MAIS</div>}
          </div>
          {dayOrders.length > 0 && <span className="absolute bottom-2 right-2 text-[10px] font-black text-brand-600">{dayOrders.length}</span>}
        </div>
      );
    }
    return days;
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'dark bg-dark-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <header className="p-4 md:p-8 bg-white dark:bg-dark-900 border-b border-gray-200 dark:border-zinc-800 shadow-sm sticky top-0 z-[100]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-brand-600/30">
                      <LayoutDashboard size={24} />
                  </div>
                  <div>
                      <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">Comunicação Visual</h1>
                      <p className="text-[10px] font-bold text-brand-600 uppercase tracking-widest mt-1">Estação de Trabalho: Dudu</p>
                  </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                  {/* Seletor de Temas */}
                  <div className="flex bg-gray-100 dark:bg-dark-800 p-1 rounded-2xl border border-gray-200 dark:border-zinc-700">
                      <button onClick={() => setTheme('light')} className={`p-2.5 rounded-xl transition-all ${theme === 'light' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-400'}`}><Sun size={18} /></button>
                      <button onClick={() => setTheme('brand')} className={`p-2.5 rounded-xl transition-all ${theme === 'brand' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-400'}`}><Palette size={18} /></button>
                      <button onClick={() => setTheme('dark')} className={`p-2.5 rounded-xl transition-all ${theme === 'dark' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-400'}`}><Moon size={18} /></button>
                  </div>
                  
                  <div className="h-10 w-px bg-gray-200 dark:bg-zinc-700 mx-2" />

                  <button onClick={logout} className="flex-1 md:flex-none bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">SAIR</button>
              </div>
          </div>

          {/* Navegação por Abas */}
          <div className="max-w-7xl mx-auto flex gap-2 mt-8 overflow-x-auto pb-2 scrollbar-hide">
              {[
                  { id: 'production', label: 'Produção Ativa', icon: Package, count: activeOrders.length },
                  { id: 'calendar', label: 'Agenda / Calendário', icon: CalendarIcon, count: null },
                  { id: 'history', label: 'Histórico de Entregas', icon: History, count: historyOrders.length }
              ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap
                        ${activeTab === tab.id ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30' : 'text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-800'}
                    `}
                  >
                      <tab.icon size={18} />
                      {tab.label}
                      {tab.count !== null && <span className={`ml-2 px-2 py-0.5 rounded-lg text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100 dark:bg-dark-800'}`}>{tab.count}</span>}
                  </button>
              ))}
          </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Aba: PRODUÇÃO */}
          {activeTab === 'production' && (
              <div className="flex gap-6 overflow-x-auto pb-6 h-[calc(100vh-320px)] snap-x">
                  {columns.map(col => (
                      <div key={col.id} className="flex-1 min-w-[320px] max-w-[420px] flex flex-col bg-white/50 dark:bg-dark-900/50 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 overflow-hidden snap-start shadow-inner">
                          <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-dark-900">
                              <h3 className={`font-black uppercase text-xs tracking-widest flex items-center gap-3 ${col.color}`}>
                                  <div className={`w-3 h-3 rounded-full bg-current ${col.id === 'production' ? 'animate-pulse' : ''}`} />
                                  {col.label}
                              </h3>
                              <span className="bg-gray-100 dark:bg-zinc-800 px-4 py-1.5 rounded-full text-[10px] font-black text-gray-600 dark:text-zinc-400 border border-gray-200 dark:border-zinc-700">
                                  {activeOrders.filter(o => o.status === col.id).length}
                              </span>
                          </div>
                          <div className="p-4 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
                              {activeOrders.filter(o => o.status === col.id).map(order => <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />)}
                              {activeOrders.filter(o => o.status === col.id).length === 0 && (
                                  <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale py-20">
                                      <Package size={48} />
                                      <p className="text-[10px] font-black uppercase mt-2">Vazio</p>
                                  </div>
                              )}
                          </div>
                      </div>
                  ))}
              </div>
          )}

          {/* Aba: CALENDÁRIO */}
          {activeTab === 'calendar' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                  <div className="lg:col-span-2 space-y-6">
                      <div className="bg-white dark:bg-dark-800 p-6 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-sm">
                          <div className="flex justify-between items-center mb-8">
                              <h3 className="text-xl font-black uppercase tracking-tighter">
                                  {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                              </h3>
                              <div className="flex gap-2">
                                  <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-3 hover:bg-gray-100 dark:hover:bg-dark-900 rounded-2xl transition-all"><ChevronLeft/></button>
                                  <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-3 hover:bg-gray-100 dark:hover:bg-dark-900 rounded-2xl transition-all"><ChevronRight/></button>
                              </div>
                          </div>
                          <div className="grid grid-cols-7 gap-2">
                              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                                  <div key={d} className="text-center text-[10px] font-black text-gray-400 uppercase pb-2">{d}</div>
                              ))}
                              {renderCalendar()}
                          </div>
                      </div>
                  </div>
                  <div className="space-y-6">
                      <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                          <Info size={16} className="text-brand-600"/> Pedidos para {selectedDate ? new Date(selectedDate + 'T12:00:00').toLocaleDateString() : 'Selecione um dia'}
                      </h3>
                      <div className="space-y-4">
                          {selectedDate ? (
                              myOrders.filter(o => o.deadline === selectedDate).map(order => <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />)
                          ) : (
                              <div className="bg-gray-100 dark:bg-dark-900 p-10 rounded-[2.5rem] border-2 border-dashed border-gray-200 dark:border-zinc-800 text-center text-gray-400">
                                  Toque em uma data no calendário para ver os prazos.
                              </div>
                          )}
                          {selectedDate && myOrders.filter(o => o.deadline === selectedDate).length === 0 && (
                            <p className="text-center py-10 text-gray-400 text-sm font-bold">Nenhum pedido para este dia.</p>
                          )}
                      </div>
                  </div>
              </div>
          )}

          {/* Aba: HISTÓRICO */}
          {activeTab === 'history' && (
              <div className="animate-fade-in space-y-6">
                  <div className="bg-white dark:bg-dark-800 p-6 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="p-4 bg-green-500/10 text-green-600 rounded-2xl">
                            <History size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black uppercase tracking-tighter">Entregas Finalizadas</h3>
                            <p className="text-xs text-gray-400 font-bold">Total de {historyOrders.length} pedidos concluídos por você.</p>
                        </div>
                      </div>
                      <div className="relative w-full md:w-64">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16}/>
                          <input placeholder="Filtrar por cliente..." className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2 text-xs outline-none focus:ring-2 focus:ring-brand-600" />
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {historyOrders.map(order => <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />)}
                      {historyOrders.length === 0 && (
                          <div className="col-span-full py-40 text-center opacity-20 grayscale flex flex-col items-center">
                              <History size={80} />
                              <p className="text-xl font-black uppercase mt-4">Nenhum pedido finalizado ainda.</p>
                          </div>
                      )}
                  </div>
              </div>
          )}
      </main>

      {/* MODAL DE DETALHES (MANTIDO CONFORME REGRA CRÍTICA) */}
      {selectedOrder && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[200] p-4">
              <div className="bg-white dark:bg-dark-800 w-full max-w-6xl h-[92vh] rounded-[3rem] border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden animate-fade-in shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                  <div className="p-8 bg-gray-50 dark:bg-dark-900 flex justify-between items-center border-b border-gray-200 dark:border-zinc-700">
                      <div className="flex items-center gap-6">
                          <div>
                              <h3 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">{selectedOrder.clientName}</h3>
                              <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mt-1 flex items-center gap-2">
                                  ID: {selectedOrder.id} • Designer: {selectedOrder.responsibleName}
                              </p>
                          </div>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="p-3 hover:bg-red-500 hover:text-white rounded-full transition-all text-gray-400"><X size={32} /></button>
                  </div>

                  <div className="flex-1 flex overflow-hidden">
                      <div className="flex-1 p-10 overflow-y-auto space-y-10 custom-scrollbar">
                          {selectedOrder.status !== 'ready' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <button onClick={() => updateOrderStatus(selectedOrder.id, 'production')} className="bg-orange-600 hover:bg-orange-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 shadow-xl shadow-orange-600/20 transition-all active:scale-95"><Play size={24}/> INICIAR PRODUÇÃO</button>
                                <button onClick={() => updateOrderStatus(selectedOrder.id, 'pending')} className="bg-red-600 hover:bg-red-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 shadow-xl shadow-red-600/20 transition-all active:scale-95"><AlertTriangle size={24}/> SINALIZAR PENDÊNCIA</button>
                                <button onClick={() => updateOrderStatus(selectedOrder.id, 'ready')} className="bg-green-600 hover:bg-green-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex flex-col items-center gap-2 shadow-xl shadow-green-600/20 transition-all active:scale-95"><CheckCircle size={24}/> MARCAR PRONTO</button>
                            </div>
                          )}

                          <div className="bg-gray-50 dark:bg-dark-900/50 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-700">
                              <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Info size={14}/> Especificações do Designer</h5>
                              <p className="text-2xl font-medium text-gray-800 dark:text-zinc-200 leading-relaxed italic">"{selectedOrder.description}"</p>
                          </div>

                          <div className="space-y-4">
                              <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Package size={14}/> Itens para Produzir</h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {selectedOrder.items.map((it, idx) => (
                                      <div key={idx} className="flex justify-between items-center bg-gray-50 dark:bg-dark-950 p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 group hover:border-brand-600 transition-colors">
                                          <span className="font-black text-xl text-gray-900 dark:text-white uppercase tracking-tight">{it.name}</span>
                                          <span className="bg-brand-600 text-white px-6 py-2 rounded-2xl font-black text-xl shadow-lg">x{it.quantity}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {selectedOrder.attachments.length > 0 && (
                            <div className="space-y-4">
                                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Arquivos de Arte</h5>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                    {selectedOrder.attachments.map(att => (
                                        <div key={att.id} className="relative group rounded-[2rem] overflow-hidden border border-gray-200 dark:border-zinc-700 shadow-lg aspect-square">
                                            <img src={att.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                <a href={att.url} download className="bg-white text-black px-6 py-2 rounded-full font-black text-xs uppercase">BAIXAR ARTE</a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                          )}
                      </div>

                      <div className="w-96 bg-gray-50 dark:bg-dark-900 border-l border-gray-200 dark:border-zinc-700 flex flex-col">
                          <div className="p-6 border-b border-gray-200 dark:border-zinc-700 font-black text-[10px] tracking-widest uppercase flex items-center justify-between text-gray-400 bg-white dark:bg-dark-950">
                             <div className="flex items-center gap-2"><MessageSquare size={16} className="text-brand-600"/> Diálogo do Pedido</div>
                             <button onClick={() => toggleUrgency(selectedOrder.id)} className={`px-3 py-1 rounded-full text-[9px] font-black transition-all border ${selectedOrder.isUrgent ? 'bg-red-600 border-red-600 text-white animate-pulse' : 'bg-transparent border-gray-300 dark:border-zinc-700 text-gray-500 hover:bg-red-500 hover:text-white hover:border-red-500'}`}>
                                 {selectedOrder.isUrgent ? 'URGÊNCIA ATIVA' : 'SINALIZAR URGÊNCIA'}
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
                              <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Mandar aviso..." className="flex-1 bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-xs text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600" />
                              <button type="submit" className="bg-brand-600 p-4 rounded-2xl text-white shadow-lg shadow-brand-600/30 transition-all active:scale-95"><Send size={20}/></button>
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
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};
