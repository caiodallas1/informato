
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { 
  Package, CheckCircle, Clock, Calendar, AlertTriangle, 
  MessageSquare, Play, Pause, X, Filter, Search, 
  FileText, Download, Send, AlertOctagon, List, Paperclip, Image as ImageIcon, History
} from 'lucide-react';
import { Order, Attachment } from '../types';

export const ProductionDudu: React.FC = () => {
  const { orders, updateOrderStatus, addMessage, messages, user, logout } = useStore();
  
  // States
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [timeFilter, setTimeFilter] = useState<'today' | '7days' | '15days' | 'all'>('all');
  const [showHistory, setShowHistory] = useState(false); // New state for history
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showGeneralChat, setShowGeneralChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);

  // Quick Complaint Presets
  const quickProblems = [
    "Arquivo com problema", "Falta informação no pedido", "Arte com baixa qualidade",
    "Material não especificado", "Quantidade confusa", "Prazo muito curto",
    "Pedido precisa de revisão", "Não entendi a produção desse item"
  ];

  // Filtering Logic
  // Show 'ready' if history is on, otherwise show active (not ready)
  const myOrders = orders.filter(o => o.targetProducer === 'dudu' && (showHistory ? o.status === 'ready' : o.status !== 'ready'));
  
  const filteredOrders = myOrders.filter(o => {
    if (showHistory) return true; // Show all history without date filter usually, or keep filters
    if (timeFilter === 'all') return true;
    if (!o.deadline) return false;
    
    const deadline = new Date(o.deadline);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (timeFilter === 'today') return diffDays <= 0;
    if (timeFilter === '7days') return diffDays <= 7;
    if (timeFilter === '15days') return diffDays <= 15;
    return true;
  });

  // Chat Logic
  const orderMessages = messages.filter(m => selectedOrder ? m.chatId === selectedOrder.chatId : false);
  const generalMessages = messages.filter(m => m.chatId === 'general');

  const handleSendMessage = (chatId: string, text: string) => {
    if ((!text.trim() && !attachment) || !user) return;
    addMessage({
        id: Date.now().toString(),
        chatId,
        userId: user.id,
        userName: user.name,
        content: text,
        timestamp: new Date().toISOString(),
        attachment: attachment || undefined
    });
    setChatInput('');
    setAttachment(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = () => {
              setAttachment({
                  id: Date.now().toString(),
                  name: file.name,
                  url: reader.result as string,
                  type: file.type.startsWith('image') ? 'image' : 'document',
                  createdAt: new Date().toISOString()
              });
          };
          reader.readAsDataURL(file);
      }
  };

  const parseDate = (dateStr: string) => {
      if(!dateStr) return null;
      if(dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const [y, m, d] = dateStr.split('-').map(Number);
          return new Date(y, m-1, d);
      }
      return new Date(dateStr);
  };

  const getDeadlineColor = (dateStr: string) => {
      if(showHistory) return 'text-zinc-500';
      const d = parseDate(dateStr);
      if(!d) return 'text-zinc-400';
      const today = new Date();
      today.setHours(0,0,0,0);
      if (d < today) return 'text-red-500 font-black'; // Late
      if (d.getTime() === today.getTime()) return 'text-orange-500 font-bold'; // Today
      return 'text-green-500';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 p-6 flex flex-col font-sans relative transition-colors duration-300">
      
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8 bg-white dark:bg-dark-900 p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 shadow-xl">
        <div>
            <h1 className="text-4xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                <span className="bg-brand-600 text-white px-3 py-1 rounded-xl text-2xl">P</span>
                Central Dudu
            </h1>
            <p className="text-gray-500 dark:text-zinc-400 text-lg mt-1">{showHistory ? 'Histórico de Pedidos Entregues' : 'Organize, produza e entregue.'}</p>
        </div>

        <div className="flex flex-wrap gap-3">
            {/* History Toggle */}
             <button 
                onClick={() => setShowHistory(!showHistory)}
                className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${showHistory ? 'bg-zinc-700 text-white' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-zinc-400 border border-gray-200 dark:border-zinc-700'}`}
            >
                <History size={20} /> {showHistory ? 'Voltar aos Pendentes' : 'Ver Histórico'}
            </button>

            {!showHistory && (
                <>
                {/* Time Filters */}
                <div className="bg-gray-100 dark:bg-dark-800 p-1.5 rounded-xl flex border border-gray-200 dark:border-zinc-700">
                    {[
                        {id: 'today', label: 'Hoje'},
                        {id: '7days', label: '7 Dias'},
                        {id: '15days', label: '15 Dias'},
                        {id: 'all', label: 'Todos'}
                    ].map(f => (
                        <button 
                            key={f.id}
                            onClick={() => setTimeFilter(f.id as any)}
                            className={`px-4 lg:px-6 py-3 rounded-lg font-bold transition-all ${timeFilter === f.id ? 'bg-brand-600 text-white shadow-lg' : 'text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-zinc-700'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* View Mode */}
                <div className="bg-gray-100 dark:bg-dark-800 p-1.5 rounded-xl flex border border-gray-200 dark:border-zinc-700">
                    <button onClick={() => setViewMode('list')} className={`p-3 rounded-lg ${viewMode === 'list' ? 'bg-zinc-300 dark:bg-zinc-600 text-gray-900 dark:text-white' : 'text-gray-400 dark:text-zinc-500'}`}><List size={24}/></button>
                    <button onClick={() => setViewMode('calendar')} className={`p-3 rounded-lg ${viewMode === 'calendar' ? 'bg-zinc-300 dark:bg-zinc-600 text-gray-900 dark:text-white' : 'text-gray-400 dark:text-zinc-500'}`}><Calendar size={24}/></button>
                </div>
                </>
            )}

            <button onClick={() => setShowGeneralChat(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg">
                <MessageSquare size={20} /> Chat
            </button>
            
            <button onClick={logout} className="bg-gray-200 dark:bg-zinc-800 hover:bg-red-600 hover:text-white text-gray-700 dark:text-zinc-300 px-6 py-3 rounded-xl font-bold transition-colors">
                Sair
            </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
          {viewMode === 'list' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredOrders.length === 0 && (
                      <div className="col-span-full py-20 text-center text-gray-500 dark:text-zinc-600">
                          <Package size={64} className="mx-auto mb-4 opacity-20" />
                          <p className="text-2xl font-bold">{showHistory ? 'Nenhum pedido no histórico recente.' : 'Tudo limpo por aqui, Dudu!'}</p>
                      </div>
                  )}
                  {filteredOrders.map(order => (
                      <div 
                        key={order.id} 
                        onClick={() => setSelectedOrder(order)}
                        className={`
                            bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-800/80 p-6 rounded-3xl border shadow-xl cursor-pointer group transition-all hover:scale-[1.01]
                            ${order.status === 'ready' ? 'border-green-500/30 opacity-75 hover:opacity-100' : 'border-gray-200 dark:border-zinc-700 hover:border-brand-500/50'}
                        `}
                      >
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <span className="text-gray-400 dark:text-zinc-500 font-mono text-sm bg-gray-100 dark:bg-dark-900 px-2 py-1 rounded">#{order.id.slice(0,4)}</span>
                                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1 leading-tight">{order.clientName}</h3>
                              </div>
                              <div className={`text-right ${getDeadlineColor(order.deadline)}`}>
                                  <p className="text-xs uppercase tracking-wider font-bold">Entrega</p>
                                  <p className="text-xl font-bold">{order.deadline ? parseDate(order.deadline)?.toLocaleDateString().slice(0,5) : 'S/D'}</p>
                              </div>
                          </div>

                          <div className="bg-gray-100 dark:bg-dark-900/50 p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 mb-4">
                              <p className="text-gray-600 dark:text-zinc-300 font-medium line-clamp-2">{order.description}</p>
                          </div>

                          <div className="space-y-2 mb-6">
                              {order.items.slice(0, 2).map((item, i) => (
                                  <div key={i} className="flex justify-between items-center text-gray-700 dark:text-zinc-200">
                                      <span>{item.name}</span>
                                      <span className="bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 px-3 py-1 rounded-lg font-bold">{item.quantity}x</span>
                                  </div>
                              ))}
                              {order.items.length > 2 && <p className="text-xs text-gray-500 dark:text-zinc-500 text-center">+ {order.items.length - 2} itens...</p>}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-zinc-700/50">
                              <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full ${order.status === 'pending' ? 'bg-red-500 animate-pulse' : order.status === 'ready' ? 'bg-green-500' : 'bg-orange-500'}`} />
                                  <span className="text-sm font-bold uppercase text-gray-500 dark:text-zinc-400">
                                      {order.status === 'pending' ? 'PENDENTE' : order.status === 'ready' ? 'FINALIZADO' : 'EM PRODUÇÃO'}
                                  </span>
                              </div>
                              <span className="text-xs text-gray-500 dark:text-zinc-600">Por: {order.responsibleName?.split(' ')[0]}</span>
                          </div>
                      </div>
                  ))}
              </div>
          ) : (
              // Simple Calendar View
              <div className="bg-white dark:bg-dark-800 p-8 rounded-3xl border border-gray-200 dark:border-zinc-700 min-h-[600px]">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2"><Calendar className="text-brand-500" /> Calendário de Entregas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredOrders.sort((a,b) => (a.deadline||'').localeCompare(b.deadline||'')).map(order => (
                          <div key={order.id} onClick={() => setSelectedOrder(order)} className="bg-gray-100 dark:bg-dark-900 p-4 rounded-xl border border-gray-200 dark:border-zinc-700 hover:border-brand-500 cursor-pointer">
                              <div className={`font-bold text-lg mb-1 ${getDeadlineColor(order.deadline)}`}>
                                  {order.deadline ? parseDate(order.deadline)?.toLocaleDateString() : 'Sem Data'}
                              </div>
                              <div className="font-bold text-gray-900 dark:text-white truncate">{order.clientName}</div>
                              <div className="text-sm text-gray-500 dark:text-zinc-500 truncate">{order.items[0]?.name}</div>
                          </div>
                      ))}
                  </div>
              </div>
          )}
      </div>

      {/* GENERAL CHAT DRAWER */}
      {showGeneralChat && (
          <div className="fixed inset-y-0 right-0 w-full md:w-[400px] bg-white dark:bg-dark-800 border-l border-gray-200 dark:border-zinc-700 shadow-2xl z-50 flex flex-col animate-fade-in">
              <div className="p-4 border-b border-gray-200 dark:border-zinc-700 flex justify-between items-center bg-gray-50 dark:bg-dark-900">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><MessageSquare size={18} /> Chat da Equipe</h3>
                  <button onClick={() => setShowGeneralChat(false)} className="text-gray-500 dark:text-zinc-500 hover:text-red-500 dark:hover:text-white"><X /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-dark-900/50">
                  {generalMessages.map(m => (
                      <div key={m.id} className={`flex flex-col ${m.userId === user?.id ? 'items-end' : 'items-start'}`}>
                          <span className="text-[10px] text-gray-500 dark:text-zinc-500 font-bold mb-1">{m.userName}</span>
                          <div className={`p-3 rounded-xl max-w-[85%] text-sm ${m.userId === user?.id ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-zinc-700 text-gray-900 dark:text-zinc-200'}`}>
                              {m.attachment && (
                                <div className="mb-2 rounded-lg overflow-hidden border border-black/10">
                                    {m.attachment.type === 'image' ? (
                                        <img src={m.attachment.url} alt="Anexo" className="max-w-full" />
                                    ) : (
                                        <div className="bg-black/20 p-2 rounded flex items-center gap-2">
                                            <FileText size={16} /> <span className="underline">{m.attachment.name}</span>
                                        </div>
                                    )}
                                </div>
                              )}
                              {m.content}
                          </div>
                      </div>
                  ))}
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-900 border-t border-gray-200 dark:border-zinc-700 space-y-2">
                  {attachment && (
                      <div className="bg-brand-50 dark:bg-brand-600/20 p-2 rounded-lg text-brand-600 dark:text-brand-500 text-xs font-bold flex items-center justify-between border border-brand-200 dark:border-brand-500/30">
                          <span className="flex items-center gap-2"><Paperclip size={12}/> {attachment.name}</span>
                          <button onClick={() => setAttachment(null)}><X size={12}/></button>
                      </div>
                  )}
                  <div className="flex gap-2">
                      <label className="bg-gray-200 dark:bg-zinc-800 p-2.5 rounded-lg text-gray-500 dark:text-zinc-400 cursor-pointer hover:bg-gray-300 dark:hover:bg-zinc-700 hover:text-gray-900 dark:hover:text-white transition-colors">
                         <Paperclip size={20} />
                         <input type="file" className="hidden" onChange={handleFileUpload} />
                      </label>
                      <input 
                        className="flex-1 bg-white dark:bg-dark-800 border border-gray-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white outline-none" 
                        placeholder="Mensagem geral..."
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSendMessage('general', chatInput)}
                      />
                      <button onClick={() => handleSendMessage('general', chatInput)} className="bg-blue-600 text-white p-2 rounded-lg"><Send size={18} /></button>
                  </div>
              </div>
          </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-dark-800 w-full max-w-6xl h-[90vh] rounded-3xl border border-gray-200 dark:border-zinc-700 shadow-2xl flex flex-col overflow-hidden animate-fade-in">
                  
                  {/* Modal Header */}
                  <div className="bg-gray-50 dark:bg-dark-900 p-6 border-b border-gray-200 dark:border-zinc-700 flex justify-between items-center">
                      <div>
                          <div className="flex items-center gap-3 mb-1">
                              <h2 className="text-3xl font-black text-gray-900 dark:text-white">{selectedOrder.clientName}</h2>
                              <span className="bg-gray-200 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 px-3 py-1 rounded-lg font-mono font-bold">#{selectedOrder.id.slice(0,6)}</span>
                          </div>
                          <p className="text-gray-500 dark:text-zinc-500">Criado por <strong className="text-gray-700 dark:text-zinc-300">{selectedOrder.responsibleName}</strong> em {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="bg-gray-200 dark:bg-zinc-800 hover:bg-red-600 dark:hover:bg-red-600 text-gray-900 dark:text-white p-3 rounded-full transition-colors"><X size={24} /></button>
                  </div>

                  <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                      {/* Left: Details */}
                      <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-white dark:bg-dark-800">
                          
                          {/* Status Actions */}
                          {selectedOrder.status !== 'ready' ? (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <button onClick={() => updateOrderStatus(selectedOrder.id, 'production', 'Iniciando')} className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl font-bold flex flex-col items-center gap-2 transition-transform active:scale-95">
                                  <Play size={24} /> INICIAR
                              </button>
                              <button onClick={() => { const r = prompt("Motivo da pausa?"); if(r) updateOrderStatus(selectedOrder.id, 'production', `Pausado: ${r}`) }} className="bg-gray-600 hover:bg-gray-500 text-white p-4 rounded-2xl font-bold flex flex-col items-center gap-2 transition-transform active:scale-95">
                                  <Pause size={24} /> PAUSAR
                              </button>
                              <button onClick={() => { const r = prompt("Motivo da pendência?"); if(r) updateOrderStatus(selectedOrder.id, 'pending', r) }} className="bg-orange-600 hover:bg-orange-700 text-white p-4 rounded-2xl font-bold flex flex-col items-center gap-2 transition-transform active:scale-95">
                                  <AlertTriangle size={24} /> PENDÊNCIA
                              </button>
                              <button onClick={() => { if(confirm("Finalizar produção?")) { updateOrderStatus(selectedOrder.id, 'ready'); setSelectedOrder(null); } }} className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-2xl font-bold flex flex-col items-center gap-2 transition-transform active:scale-95">
                                  <CheckCircle size={24} /> FINALIZAR
                              </button>
                          </div>
                          ) : (
                              <div className="bg-green-100 dark:bg-green-900/20 p-6 rounded-2xl text-center border border-green-200 dark:border-green-800">
                                  <h3 className="text-2xl font-bold text-green-700 dark:text-green-500 mb-2">Pedido Finalizado!</h3>
                                  <p className="text-green-600 dark:text-green-400">Este pedido já foi marcado como pronto.</p>
                                  <button onClick={() => updateOrderStatus(selectedOrder.id, 'production')} className="mt-4 bg-zinc-700 text-white px-4 py-2 rounded-lg font-bold text-sm">Voltar para Produção (Correção)</button>
                              </div>
                          )}

                          {/* Info Blocks */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="bg-gray-50 dark:bg-dark-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700">
                                  <h4 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-2 flex items-center gap-2"><Clock size={16}/> Prazo de Entrega</h4>
                                  <p className={`text-3xl ${getDeadlineColor(selectedOrder.deadline)}`}>
                                      {selectedOrder.deadline ? parseDate(selectedOrder.deadline)?.toLocaleDateString() : 'Não definido'}
                                  </p>
                              </div>
                              <div className="bg-gray-50 dark:bg-dark-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700">
                                  <h4 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-2 flex items-center gap-2"><AlertOctagon size={16}/> Status Atual</h4>
                                  <p className="text-3xl font-bold text-gray-900 dark:text-white uppercase">{selectedOrder.status === 'pending' ? 'Pendente' : selectedOrder.status === 'ready' ? 'Finalizado' : 'Em Produção'}</p>
                              </div>
                          </div>

                          {/* Description */}
                          <div className="bg-gray-50 dark:bg-dark-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-700">
                              <h4 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-4">Descrição e Observações</h4>
                              <p className="text-gray-800 dark:text-zinc-200 text-lg leading-relaxed whitespace-pre-wrap">{selectedOrder.description}</p>
                          </div>

                          {/* Items */}
                          <div>
                              <h4 className="text-gray-900 dark:text-white font-bold text-xl mb-4">Itens do Pedido</h4>
                              <div className="space-y-3">
                                  {selectedOrder.items.map((item, idx) => (
                                      <div key={idx} className="bg-gray-50 dark:bg-dark-900 p-4 rounded-xl border border-gray-200 dark:border-zinc-700 flex justify-between items-center">
                                          <span className="text-lg text-gray-800 dark:text-white font-medium">{item.name}</span>
                                          <span className="bg-brand-600 text-white px-4 py-2 rounded-lg text-xl font-bold">{item.quantity}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {/* Attachments */}
                          <div>
                              <h4 className="text-gray-900 dark:text-white font-bold text-xl mb-4">Arquivos e Anexos</h4>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  {selectedOrder.attachments.map(att => (
                                      <div key={att.id} className="bg-gray-50 dark:bg-dark-900 p-3 rounded-xl border border-gray-200 dark:border-zinc-700 flex flex-col gap-3 group">
                                          <div className="aspect-square bg-black/5 dark:bg-black/50 rounded-lg flex items-center justify-center overflow-hidden relative">
                                              {att.type === 'image' ? <img src={att.url} className="w-full h-full object-cover" /> : <FileText size={32} className="text-gray-400 dark:text-zinc-500" />}
                                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                  <a href={att.url} download={att.name} className="bg-white text-dark-900 p-2 rounded-full"><Download size={20} /></a>
                                              </div>
                                          </div>
                                          <p className="text-xs text-gray-600 dark:text-zinc-400 truncate font-bold">{att.name}</p>
                                      </div>
                                  ))}
                                  {selectedOrder.attachments.length === 0 && <p className="text-gray-500 dark:text-zinc-500 italic">Sem anexos.</p>}
                              </div>
                          </div>
                      </div>

                      {/* Right: Order Chat */}
                      <div className="w-full lg:w-[400px] bg-gray-100 dark:bg-dark-900 border-l border-gray-200 dark:border-zinc-700 flex flex-col">
                          <div className="p-4 border-b border-gray-200 dark:border-zinc-700 bg-white dark:bg-dark-950 font-bold text-gray-900 dark:text-white flex items-center gap-2">
                              <MessageSquare size={18} className="text-brand-500" /> Chat do Pedido
                          </div>
                          
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-dark-900">
                              {orderMessages.length === 0 && <p className="text-center text-gray-500 dark:text-zinc-600 text-sm py-4">Nenhuma mensagem neste pedido.</p>}
                              {orderMessages.map(m => (
                                  <div key={m.id} className={`flex flex-col ${m.userId === user?.id ? 'items-end' : 'items-start'}`}>
                                      <span className="text-[10px] text-gray-500 dark:text-zinc-500 font-bold mb-1">{m.userName}</span>
                                      <div className={`p-3 rounded-xl max-w-[90%] text-sm ${m.userId === user?.id ? 'bg-brand-600 text-white' : 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-zinc-300'}`}>
                                          {m.attachment && (
                                            <div className="mb-2 rounded-lg overflow-hidden border border-black/10">
                                                {m.attachment.type === 'image' ? (
                                                    <img src={m.attachment.url} alt="Anexo" className="max-w-full" />
                                                ) : (
                                                    <div className="bg-black/20 p-2 rounded flex items-center gap-2">
                                                        <FileText size={16} /> <span className="underline">{m.attachment.name}</span>
                                                    </div>
                                                )}
                                            </div>
                                          )}
                                          {m.content}
                                      </div>
                                  </div>
                              ))}
                          </div>

                          {/* Quick Problems */}
                          <div className="p-2 grid grid-cols-2 gap-2 bg-gray-50 dark:bg-dark-950 border-t border-gray-200 dark:border-zinc-800">
                              {quickProblems.map((prob, i) => (
                                  <button 
                                    key={i} 
                                    onClick={() => handleSendMessage(selectedOrder.chatId, `⚠️ RELATO: ${prob}`)}
                                    className="bg-white dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-900/50 hover:text-red-600 dark:hover:text-red-200 text-gray-500 dark:text-zinc-400 text-[10px] font-bold py-2 px-1 rounded border border-gray-200 dark:border-zinc-700 transition-colors shadow-sm"
                                  >
                                      {prob}
                                  </button>
                              ))}
                          </div>

                          <div className="p-4 bg-gray-50 dark:bg-dark-950 border-t border-gray-200 dark:border-zinc-800 space-y-2">
                              {attachment && (
                                  <div className="bg-brand-50 dark:bg-brand-600/20 p-2 rounded-lg text-brand-600 dark:text-brand-500 text-xs font-bold flex items-center justify-between border border-brand-200 dark:border-brand-500/30">
                                      <span className="flex items-center gap-2"><Paperclip size={12}/> {attachment.name}</span>
                                      <button onClick={() => setAttachment(null)}><X size={12}/></button>
                                  </div>
                              )}
                              <div className="flex gap-2">
                                  <label className="bg-gray-200 dark:bg-zinc-800 p-3 rounded-lg text-gray-500 dark:text-zinc-400 cursor-pointer hover:bg-gray-300 dark:hover:bg-zinc-700 hover:text-gray-900 dark:hover:text-white transition-colors">
                                     <Paperclip size={20} />
                                     <input type="file" className="hidden" onChange={handleFileUpload} />
                                  </label>
                                  <input 
                                    className="flex-1 bg-white dark:bg-dark-800 border border-gray-300 dark:border-zinc-700 rounded-lg px-3 py-3 text-gray-900 dark:text-white outline-none focus:border-brand-500 transition-colors" 
                                    placeholder="Escreva sobre o pedido..."
                                    value={chatInput}
                                    onChange={e => setChatInput(e.target.value)}
                                    onKeyPress={e => e.key === 'Enter' && handleSendMessage(selectedOrder.chatId, chatInput)}
                                  />
                                  <button onClick={() => handleSendMessage(selectedOrder.chatId, chatInput)} className="bg-brand-600 text-white p-3 rounded-lg hover:bg-brand-700"><Send size={20} /></button>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
