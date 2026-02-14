
import React, { useState, useEffect, useRef } from 'react';
import { useStore, getBrazilTime } from '../store';
import { Order, ProductItem, OrderStatus, Attachment } from '../types';
import { Plus, Search, Calendar, Trash2, Edit2, X, Save, AlertTriangle, Link, Phone, Clock, User, Package, Paperclip, FileText, Image as ImageIcon, Upload } from 'lucide-react';

export const Orders: React.FC = () => {
  const { orders, addOrder, editOrder, deleteOrder, user } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [calendarFilter, setCalendarFilter] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [currentOrder, setCurrentOrder] = useState<Partial<Order>>({
    clientName: '', clientPhone: '', description: '', items: [], blingLink: '', status: 'art_creation', deadline: '', deadlineTime: '', targetProducer: '', attachments: []
  });
  const [newItem, setNewItem] = useState({ name: '', quantity: 1 });

  const handleAddItem = () => {
    if (!newItem.name) return;
    const items = [...(currentOrder.items || []), { id: Date.now().toString(), name: newItem.name, quantity: newItem.quantity }];
    setCurrentOrder({ ...currentOrder, items });
    setNewItem({ name: '', quantity: 1 });
  };

  const handleRemoveItem = (id: string) => {
    const items = currentOrder.items?.filter(it => (it as any).id !== id);
    setCurrentOrder({ ...currentOrder, items });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newAttachments: Attachment[] = [...(currentOrder.attachments || [])];
    let processedCount = 0;

    // Fixed: Explicitly cast Array.from(files) as File[] to prevent 'unknown' type errors for 'file'
    (Array.from(files) as File[]).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        newAttachments.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          url: base64,
          type: file.type.startsWith('image') ? 'image' : 'document',
          createdAt: getBrazilTime().toISOString(),
          senderName: user?.name
        });

        processedCount++;
        if (processedCount === files.length) {
          setCurrentOrder({ ...currentOrder, attachments: newAttachments });
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveAttachment = (id: string) => {
    const attachments = currentOrder.attachments?.filter(a => a.id !== id);
    setCurrentOrder({ ...currentOrder, attachments });
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrder.clientName || !currentOrder.items?.length) {
        alert("Preencha o nome do cliente e adicione ao menos um item.");
        return;
    }

    const finalOrder: Order = {
        id: isEditing ? currentOrder.id! : Date.now().toString(),
        clientName: currentOrder.clientName!,
        clientPhone: currentOrder.clientPhone || '',
        description: currentOrder.description || '',
        items: currentOrder.items!,
        blingLink: currentOrder.blingLink || '',
        status: (currentOrder.status as OrderStatus) || 'waiting_production',
        createdAt: isEditing ? currentOrder.createdAt! : getBrazilTime().toISOString(),
        deadline: currentOrder.deadline || '',
        deadlineTime: currentOrder.deadlineTime || '',
        isUrgent: currentOrder.isUrgent || false,
        attachments: currentOrder.attachments || [],
        history: currentOrder.history || [],
        chatId: currentOrder.chatId || Date.now().toString(),
        targetProducer: currentOrder.targetProducer as any,
        responsibleName: user?.name,
        responsibleId: user?.id
    };

    if (isEditing) await editOrder(finalOrder);
    else await addOrder(finalOrder);
    
    setShowModal(false);
    setIsEditing(false);
  };

  const filteredOrders = orders.filter(o => {
      const matchesSearch = o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || o.id.includes(searchTerm);
      const matchesDate = calendarFilter ? o.deadline === calendarFilter : true;
      return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
          <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Gerenciar Pedidos</h2>
              <p className="text-sm font-bold text-gray-500">Fluxo interno e controle de OS.</p>
          </div>
          <button onClick={() => { setIsEditing(false); setCurrentOrder({ clientName: '', items: [], targetProducer: '', attachments: [] }); setShowModal(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 shadow-xl transition-all active:scale-95">
            <Plus size={20} /> NOVO PEDIDO
          </button>
      </div>

      <div className="bg-white dark:bg-dark-800 p-5 rounded-3xl border-2 border-gray-100 dark:border-zinc-700 flex flex-col md:flex-row gap-4 items-center shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Buscar por cliente ou ID..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-white text-sm pl-12 pr-4 py-4 rounded-2xl border-2 border-transparent focus:border-brand-600 outline-none transition-all font-medium" />
          </div>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-dark-900 px-5 py-3 rounded-2xl border-2 border-transparent w-full md:w-auto">
              <Calendar size={18} className="text-gray-400" />
              <input type="date" value={calendarFilter} onChange={e => setCalendarFilter(e.target.value)} className="bg-transparent text-sm font-black text-gray-900 dark:text-white outline-none" />
              {calendarFilter && <button onClick={() => setCalendarFilter('')}><X size={14} className="text-red-500"/></button>}
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOrders.map(order => (
          <div key={order.id} className={`bg-white dark:bg-dark-800 rounded-[2.5rem] border-2 transition-all group relative overflow-hidden flex flex-col ${order.isUrgent ? 'border-red-600 shadow-xl shadow-red-600/10' : 'border-gray-100 dark:border-zinc-700 shadow-sm'}`}>
            {order.isUrgent && <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-2xl z-10 animate-pulse">URGENTE</div>}
            
            <div className="p-7 flex-1">
              <div className="mb-5">
                  <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight mb-1 uppercase tracking-tight">{order.clientName}</h3>
                  <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <span className="bg-gray-100 dark:bg-dark-900 px-2 py-0.5 rounded text-gray-600 dark:text-zinc-400 border border-gray-200 dark:border-zinc-700">#{order.id.slice(0,6)}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-brand-600"><User size={10}/> {order.responsibleName?.split(' ')[0]}</span>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-gray-50 dark:bg-dark-900 p-4 rounded-2xl border border-gray-100 dark:border-zinc-800">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Data Prazo</p>
                      <p className="text-xs font-black text-gray-900 dark:text-zinc-300 flex items-center gap-1"><Calendar size={12}/> {order.deadline || '--/--'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-dark-900 p-4 rounded-2xl border border-gray-100 dark:border-zinc-800">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Horário</p>
                      <p className="text-xs font-black text-brand-600 flex items-center gap-1"><Clock size={12}/> {order.deadlineTime || '--:--'}</p>
                  </div>
              </div>

              <div className="space-y-2">
                  {order.items.slice(0, 3).map((it, i) => (
                      <div key={i} className="flex justify-between text-[11px] font-bold text-gray-600 dark:text-zinc-400">
                          <span className="truncate">{it.name}</span>
                          <span className="font-black text-gray-900 dark:text-white bg-gray-100 dark:bg-dark-900 px-1.5 rounded">x{it.quantity}</span>
                      </div>
                  ))}
                  {order.items.length > 3 && <p className="text-[10px] text-brand-600 font-black uppercase mt-1 tracking-tighter">+ {order.items.length - 3} outros itens</p>}
              </div>
            </div>

            <div className="p-5 bg-gray-50 dark:bg-dark-900/50 border-t border-gray-100 dark:border-zinc-700 flex justify-between items-center">
                <div className="flex gap-2">
                    <button onClick={() => { setIsEditing(true); setCurrentOrder(order); setShowModal(true); }} className="p-3 bg-white dark:bg-dark-800 rounded-xl text-gray-500 hover:text-brand-600 border-2 border-gray-200 dark:border-zinc-700 transition-all hover:scale-110"><Edit2 size={16}/></button>
                    <button onClick={() => { if(confirm("Excluir este pedido permanentemente?")) deleteOrder(order.id) }} className="p-3 bg-white dark:bg-dark-800 rounded-xl text-gray-500 hover:text-red-600 border-2 border-gray-200 dark:border-zinc-700 transition-all hover:scale-110"><Trash2 size={16}/></button>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Status Atual</span>
                    <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-xl shadow-sm border ${order.status === 'ready' ? 'bg-green-100 border-green-200 text-green-700' : 'bg-brand-50 border-brand-100 text-brand-600'}`}>
                        {order.status.replace('_', ' ')}
                    </span>
                </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in">
          <div className="bg-white dark:bg-dark-800 w-full max-w-2xl rounded-[3rem] shadow-2xl border border-gray-200 dark:border-zinc-700 flex flex-col max-h-[92vh] overflow-hidden">
            <div className="p-8 border-b border-gray-100 dark:border-zinc-700 flex justify-between items-center bg-gray-50/50 dark:bg-dark-900/50">
                <div>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                        {isEditing ? 'Editar Registro' : 'Lançar Pedido'}
                    </h3>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Preencha todos os campos obrigatórios</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-red-500 hover:text-white rounded-full transition-all text-gray-400"><X size={32} /></button>
            </div>

            <form onSubmit={handleSaveOrder} className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><User size={12}/> Cliente *</label>
                    <input required className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-4 text-gray-900 dark:text-white font-black outline-none focus:border-brand-600 transition-all" value={currentOrder.clientName} onChange={e => setCurrentOrder({...currentOrder, clientName: e.target.value})} placeholder="Ex: João da Silva" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Phone size={12}/> WhatsApp</label>
                    <input className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-4 text-gray-900 dark:text-white font-black outline-none focus:border-brand-600 transition-all" value={currentOrder.clientPhone} onChange={e => setCurrentOrder({...currentOrder, clientPhone: e.target.value})} placeholder="(00) 00000-0000" />
                  </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><FileText size={12}/> Descrição / Especificações</label>
                <textarea className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl p-5 text-gray-900 dark:text-white font-bold h-28 outline-none focus:border-brand-600 transition-all resize-none" placeholder="Descreva os detalhes do trabalho, tamanhos, cores..." value={currentOrder.description} onChange={e => setCurrentOrder({...currentOrder, description: e.target.value})} />
              </div>

              {/* Seção de Anexos */}
              <div className="space-y-3 bg-gray-50 dark:bg-dark-900 p-6 rounded-[2.5rem] border-2 border-gray-100 dark:border-zinc-700">
                  <div className="flex justify-between items-center mb-2">
                      <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Paperclip size={12}/> Arquivos da Arte</label>
                      <label className="cursor-pointer bg-brand-600 hover:bg-brand-700 text-white text-[10px] font-black px-4 py-2 rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-brand-600/20">
                          <Upload size={14} /> ADICIONAR ARQUIVOS
                          <input type="file" multiple className="hidden" onChange={handleFileChange} />
                      </label>
                  </div>
                  
                  {isUploading && (
                      <div className="flex items-center gap-3 py-4 text-brand-600 font-black text-xs">
                          <Clock size={16} className="animate-spin" /> PROCESSANDO ARQUIVOS...
                      </div>
                  )}

                  <div className="grid grid-cols-1 gap-2">
                      {currentOrder.attachments?.map((att) => (
                          <div key={att.id} className="flex items-center justify-between bg-white dark:bg-dark-800 p-3 rounded-2xl border-2 border-gray-100 dark:border-zinc-700 shadow-sm">
                              <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-dark-900 flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200 dark:border-zinc-700">
                                      {att.type === 'image' ? <img src={att.url} className="w-full h-full object-cover" /> : <FileText size={18} className="text-gray-400" />}
                                  </div>
                                  <div className="truncate">
                                      <p className="text-[11px] font-black text-gray-900 dark:text-white truncate uppercase tracking-tighter">{att.name}</p>
                                      <p className="text-[9px] text-gray-400 font-bold uppercase">{att.type}</p>
                                  </div>
                              </div>
                              <button type="button" onClick={() => handleRemoveAttachment(att.id)} className="p-2 text-gray-300 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                          </div>
                      ))}
                      {(!currentOrder.attachments || currentOrder.attachments.length === 0) && !isUploading && (
                          <div className="py-6 text-center border-2 border-dashed border-gray-200 dark:border-zinc-700 rounded-2xl">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nenhum arquivo anexado</p>
                          </div>
                      )}
                  </div>
              </div>

              <div className="bg-gray-50 dark:bg-dark-900 p-7 rounded-[2.5rem] border-2 border-gray-100 dark:border-zinc-700">
                  <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest block mb-5 flex items-center gap-1"><Package size={12}/> Lista de Produtos</label>
                  <div className="flex gap-3 mb-5">
                      <input className="flex-1 bg-white dark:bg-dark-800 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-brand-600 transition-all" placeholder="Qual o produto?" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                      <input type="number" className="w-24 bg-white dark:bg-dark-800 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-black text-gray-900 dark:text-white outline-none focus:border-brand-600 transition-all text-center" value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})} />
                      <button type="button" onClick={handleAddItem} className="bg-brand-600 text-white px-5 rounded-2xl font-black hover:bg-brand-700 shadow-lg shadow-brand-600/30 active:scale-95"><Plus size={24}/></button>
                  </div>
                  <div className="space-y-3">
                      {currentOrder.items?.map((it: any) => (
                          <div key={it.id} className="flex justify-between items-center bg-white dark:bg-dark-800 p-4 rounded-2xl border-2 border-gray-50 dark:border-zinc-700 shadow-sm">
                              <span className="text-sm font-black text-gray-800 dark:text-zinc-300 uppercase tracking-tight">{it.name}</span>
                              <div className="flex items-center gap-6">
                                  <span className="bg-brand-50 dark:bg-brand-600/10 text-brand-600 px-4 py-1 rounded-xl text-sm font-black border border-brand-100 dark:border-brand-500/20">x{it.quantity}</span>
                                  <button type="button" onClick={() => handleRemoveItem(it.id)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Link size={12}/> Link do Bling</label>
                    <input className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-4 text-brand-600 dark:text-brand-500 text-xs font-bold outline-none focus:border-brand-600 transition-all" value={currentOrder.blingLink} onChange={e => setCurrentOrder({...currentOrder, blingLink: e.target.value})} placeholder="Cole o link do pedido aqui" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Package size={12}/> Destinar Para</label>
                    <select className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl px-5 py-4 text-gray-900 dark:text-white font-black outline-none appearance-none focus:border-brand-600 transition-all" value={currentOrder.targetProducer} onChange={e => setCurrentOrder({...currentOrder, targetProducer: e.target.value as any})}>
                        <option value="">Aguardando Definição</option>
                        <option value="atila">ÁREA 01: SUBLIMAÇÃO (ÁTILA)</option>
                        <option value="dudu">ÁREA 02: COMUNICAÇÃO (DUDU)</option>
                    </select>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-6 pb-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Calendar size={12}/> Data Limite</label>
                    <input type="date" className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white font-black outline-none focus:border-brand-600 transition-all" value={currentOrder.deadline} onChange={e => setCurrentOrder({...currentOrder, deadline: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Clock size={12}/> Horário</label>
                    <input type="time" className="w-full bg-gray-50 dark:bg-dark-900 border-2 border-gray-100 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white font-black outline-none focus:border-brand-600 transition-all" value={currentOrder.deadlineTime} onChange={e => setCurrentOrder({...currentOrder, deadlineTime: e.target.value})} />
                  </div>
              </div>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-black py-6 rounded-[2.5rem] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 text-lg">
                <Save size={28} /> {isEditing ? 'ATUALIZAR REGISTRO' : 'CONFIRMAR PEDIDO'}
              </button>
            </form>
          </div>
        </div>
      )}
      
      <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
          .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e1e; }
      `}</style>
    </div>
  );
};
