
import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { Order, ProductItem, OrderStatus, ChatMessage, Attachment } from '../types';
import { Plus, Search, ExternalLink, Calendar, Trash2, FileText, Edit2, Share2, User as UserIcon, Truck, Eye, Send, Paperclip, X, Download, Copy, Check, Upload, UserCheck, Save } from 'lucide-react';

export const Orders: React.FC = () => {
  const { orders, addOrder, editOrder, deleteOrder, user, usersList, messages, addMessage, addAttachment } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'mine' | 'user'>('all');
  const [selectedUserId, setSelectedUserId] = useState('');

  const [currentOrder, setCurrentOrder] = useState<Partial<Order>>({
    id: '', clientName: '', clientPhone: '', description: '', items: [], blingLink: '', status: 'art_creation', deadline: '', targetProducer: ''
  });
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [newItem, setNewItem] = useState<Partial<ProductItem>>({ name: '', quantity: 1 });
  const [stagedAttachments, setStagedAttachments] = useState<Attachment[]>([]);
  
  // Chat states for the details modal
  const [chatInput, setChatInput] = useState('');
  const [chatAttachment, setChatAttachment] = useState<Attachment | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Derivar histórico de produtos únicos já cadastrados
  const productHistory = Array.from(new Set(orders.flatMap(o => o.items.map(it => it.name)))).sort();

  const orderMessages = selectedOrderDetails 
    ? messages.filter(m => m.chatId === selectedOrderDetails.chatId)
    : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (showDetails) scrollToBottom();
  }, [orderMessages, showDetails]);

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'art_creation': return 'Criação de Arte';
      case 'waiting_payment': return 'Aguard. Pagamento';
      case 'production': return 'Em Produção';
      case 'ready': return 'Pronto / Entrega';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'art_creation': return 'bg-blue-500 text-white';
      case 'production': return 'bg-yellow-500 text-dark-900';
      case 'ready': return 'bg-green-500 text-white';
      case 'pending': return 'bg-orange-500 text-white';
      case 'waiting_payment': return 'bg-zinc-500 text-white';
      default: return 'bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300';
    }
  };

  const openNewOrderModal = () => {
      setIsEditing(false);
      setCurrentOrder({ id: '', clientName: '', clientPhone: '', description: '', items: [], blingLink: '', status: 'art_creation', deadline: '', targetProducer: '' });
      setStagedAttachments([]);
      setShowModal(true);
  };

  const openEditOrderModal = (e: React.MouseEvent, order: Order) => {
      e.stopPropagation();
      setIsEditing(true);
      const formattedDeadline = order.deadline ? order.deadline.split('T')[0] : '';
      setCurrentOrder({ ...order, deadline: formattedDeadline });
      setStagedAttachments(order.attachments || []);
      setShowModal(true);
  };

  const openOrderDetails = (order: Order) => {
      setSelectedOrderDetails(order);
      setShowDetails(true);
  };

  const handleAddItem = () => {
    if (!newItem.name || !newItem.quantity) return;
    const updatedItems = [...(currentOrder.items || []), { id: Date.now().toString(), name: newItem.name, quantity: newItem.quantity }];
    setCurrentOrder({ ...currentOrder, items: updatedItems });
    setNewItem({ name: '', quantity: 1 });
  };

  const handleStagedFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
            const newAtt: Attachment = {
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                url: reader.result as string,
                type: file.type.startsWith('image') ? 'image' : 'document',
                createdAt: new Date().toISOString(),
                senderName: user?.name
            };
            setStagedAttachments(prev => [...prev, newAtt]);
        };
        reader.readAsDataURL(file);
    });
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrder.clientName || !currentOrder.items?.length) { alert("Preencha o cliente e adicione produtos."); return; }

    const finalOrder: Order = {
        id: isEditing ? currentOrder.id! : Date.now().toString(),
        clientName: currentOrder.clientName!,
        clientPhone: currentOrder.clientPhone || '',
        description: currentOrder.description || '',
        items: currentOrder.items!,
        blingLink: currentOrder.blingLink || '',
        status: (currentOrder.status as OrderStatus) || 'art_creation',
        createdAt: isEditing ? currentOrder.createdAt! : new Date().toISOString(),
        deadline: currentOrder.deadline || '',
        attachments: stagedAttachments,
        history: isEditing ? currentOrder.history! : [{ id: 'h1', action: 'Pedido Criado', userId: user?.id || '', userName: user?.name || '', timestamp: new Date().toISOString() }],
        chatId: isEditing ? currentOrder.chatId! : Date.now().toString(),
        targetProducer: currentOrder.targetProducer as any
    };

    if (isEditing) {
        await editOrder(finalOrder);
    } else {
        await addOrder(finalOrder);
        // Gerar link para o portal do cliente
        const portalUrl = `${window.location.origin}${window.location.pathname}?orderId=${finalOrder.id}`;
        setShareLink(portalUrl);
        setShowShareModal(true);
    }
    setShowModal(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!chatInput.trim() && !chatAttachment) || !user || !selectedOrderDetails) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      chatId: selectedOrderDetails.chatId,
      userId: user.id,
      userName: user.name,
      content: chatInput,
      timestamp: new Date().toISOString(),
      attachment: chatAttachment || undefined
    };

    await addMessage(newMessage);
    setChatInput('');
    setChatAttachment(null);
  };

  const handleChatFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = () => {
              setChatAttachment({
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

  const copyToClipboard = (orderId: string, customLink?: string) => {
      const link = customLink || `${window.location.origin}${window.location.pathname}?orderId=${orderId}`;
      navigator.clipboard.writeText(link);
      setCopiedId(orderId);
      setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredOrders = orders.filter(o => {
      const matchesSearch = o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || o.id.includes(searchTerm);
      if (!matchesSearch) return false;
      if (filterMode === 'mine') return o.responsibleId === user?.id;
      if (filterMode === 'user' && selectedUserId) return o.responsibleId === selectedUserId;
      return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pedidos</h2>
            <p className="text-gray-500 dark:text-zinc-500 text-sm">Gerenciamento completo da produção.</p>
          </div>
          <button onClick={openNewOrderModal} className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 font-bold">
            <Plus size={20} /> Novo Pedido
          </button>
      </div>

      <div className="bg-white dark:bg-dark-800 p-4 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col lg:flex-row gap-4 items-center shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Buscar cliente ou número do pedido..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-white pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-brand-600 transition-all" />
          </div>
          <div className="flex gap-2 bg-gray-100 dark:bg-dark-900 p-1 rounded-xl">
            <button onClick={() => setFilterMode('all')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filterMode === 'all' ? 'bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>Todos</button>
            <button onClick={() => setFilterMode('mine')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filterMode === 'mine' ? 'bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>Meus</button>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map(order => (
          <div 
            key={order.id} 
            onClick={() => openOrderDetails(order)}
            className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200 dark:border-zinc-700 overflow-hidden flex flex-col hover:shadow-xl transition-all group cursor-pointer hover:-translate-y-1"
          >
            <div className="p-6 flex-1 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${getStatusBadge(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight mt-1">{order.clientName}</h3>
                </div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest bg-gray-100 dark:bg-dark-900 px-2 py-1 rounded-lg">#{order.id.slice(0,6)}</div>
              </div>
              <div className="space-y-3">
                  <p className="text-xs text-gray-500 dark:text-zinc-400 italic line-clamp-2">"{order.description || 'Sem descrição'}"</p>
                  <div className="space-y-1.5">
                    {order.items.slice(0, 3).map((it, i) => (
                        <div key={i} className="flex justify-between items-center bg-gray-50 dark:bg-dark-900 p-2.5 rounded-xl text-xs border border-gray-100 dark:border-zinc-700/30">
                            <span className="text-gray-700 dark:text-zinc-300 font-bold truncate max-w-[70%]">{it.name}</span>
                            <span className="font-black text-brand-600 bg-brand-50 dark:bg-brand-900/30 px-2 py-0.5 rounded-md">x{it.quantity}</span>
                        </div>
                    ))}
                    {order.items.length > 3 && <p className="text-[10px] text-center text-gray-400">+ {order.items.length - 3} outros itens</p>}
                  </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-dark-900/50 p-4 flex justify-between items-center border-t border-gray-200 dark:border-zinc-700">
                <div className="flex gap-2">
                    <button onClick={(e) => openEditOrderModal(e, order)} className="p-2.5 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-xl text-gray-500 dark:text-zinc-400 transition-colors" title="Editar Pedido"><Edit2 size={16} /></button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); copyToClipboard(order.id); }} 
                        className={`p-2.5 rounded-xl transition-all ${copiedId === order.id ? 'bg-green-500 text-white' : 'hover:bg-gray-200 dark:hover:bg-zinc-800 text-gray-500 dark:text-zinc-400'}`}
                        title="Copiar Link do Cliente"
                    >
                        {copiedId === order.id ? <Check size={16} /> : <Share2 size={16} />}
                    </button>
                    {(user?.role === 'admin' || user?.permissions?.canDeleteOrders) && (
                        <button onClick={(e) => { e.stopPropagation(); if(confirm("Apagar pedido permanentemente?")) deleteOrder(order.id) }} className="p-2.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl text-gray-400 hover:text-red-500 transition-colors" title="Excluir Pedido"><Trash2 size={16} /></button>
                    )}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-brand-600 dark:text-brand-500 font-black uppercase bg-brand-50 dark:bg-brand-900/20 px-3 py-1.5 rounded-xl">
                    <Eye size={14} /> Detalhes
                </div>
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4 opacity-50">
                <div className="w-20 h-20 bg-gray-200 dark:bg-dark-800 rounded-full flex items-center justify-center mx-auto text-gray-400"><Search size={40} /></div>
                <p className="font-bold text-gray-500">Nenhum pedido encontrado.</p>
            </div>
        )}
      </div>

      {/* Share Link Modal */}
      {showShareModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 backdrop-blur-md">
              <div className="bg-white dark:bg-dark-800 w-full max-w-md rounded-3xl p-8 border border-gray-200 dark:border-zinc-700 shadow-2xl animate-fade-in text-center">
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Check size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Pedido Criado!</h3>
                  <p className="text-gray-500 dark:text-zinc-400 mb-8">O pedido foi salvo com sucesso. Compartilhe o link de acompanhamento com o cliente.</p>
                  
                  <div className="bg-gray-100 dark:bg-dark-900 p-4 rounded-2xl border border-gray-200 dark:border-zinc-700 flex items-center gap-3 mb-8">
                      <span className="text-xs text-gray-500 dark:text-zinc-500 truncate flex-1 text-left">{shareLink}</span>
                      <button onClick={() => copyToClipboard('shared', shareLink)} className={`p-2 rounded-lg transition-all ${copiedId === 'shared' ? 'bg-green-500 text-white' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
                          {copiedId === 'shared' ? <Check size={18} /> : <Copy size={18} />}
                      </button>
                  </div>

                  <button onClick={() => setShowShareModal(false)} className="w-full bg-gray-900 dark:bg-white text-white dark:text-dark-900 py-4 rounded-2xl font-black shadow-xl transition-all active:scale-95">FECHAR</button>
              </div>
          </div>
      )}

      {/* Modal de Detalhes com Chat */}
      {showDetails && selectedOrderDetails && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 w-full max-w-6xl rounded-3xl border border-gray-200 dark:border-zinc-700 flex flex-col h-[90vh] shadow-2xl overflow-hidden animate-fade-in">
             <div className="p-6 border-b border-gray-200 dark:border-zinc-700 flex justify-between items-center bg-gray-50 dark:bg-dark-900">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-2xl ${getStatusBadge(selectedOrderDetails.status)} shadow-lg shadow-current/20`}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">{selectedOrderDetails.clientName}</h3>
                    <p className="text-xs text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-widest">#{selectedOrderDetails.id} • {getStatusLabel(selectedOrderDetails.status)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => copyToClipboard(selectedOrderDetails.id)} 
                        className={`p-2.5 rounded-xl flex items-center gap-2 text-xs font-bold transition-all ${copiedId === selectedOrderDetails.id ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-zinc-300 hover:bg-brand-600 hover:text-white'}`}
                    >
                        {copiedId === selectedOrderDetails.id ? <><Check size={16} /> Link Copiado!</> : <><Share2 size={16} /> Link do Cliente</>}
                    </button>
                    <button onClick={() => setShowDetails(false)} className="bg-gray-200 dark:bg-zinc-700 hover:bg-red-500 hover:text-white p-2.5 rounded-full transition-all text-gray-500 dark:text-zinc-400"><X size={20} /></button>
                </div>
             </div>
             
             <div className="flex flex-1 overflow-hidden">
                {/* Lado Esquerdo: Informações do Pedido */}
                <div className="w-full lg:w-1/2 overflow-y-auto p-8 space-y-8 border-r border-gray-200 dark:border-zinc-700">
                    <section>
                        <h4 className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Informações Gerais</h4>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-gray-50 dark:bg-dark-900 p-5 rounded-2xl border border-gray-100 dark:border-zinc-700/50">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1">Status Atual</label>
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${getStatusBadge(selectedOrderDetails.status)}`}>{getStatusLabel(selectedOrderDetails.status)}</span>
                            </div>
                            <div className="bg-gray-50 dark:bg-dark-900 p-5 rounded-2xl border border-gray-100 dark:border-zinc-700/50">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1">Prazo de Entrega</label>
                                <p className="text-sm font-bold text-gray-800 dark:text-white flex items-center gap-2"><Calendar size={14}/> {selectedOrderDetails.deadline ? new Date(selectedOrderDetails.deadline).toLocaleDateString() : 'A definir'}</p>
                            </div>
                            {selectedOrderDetails.targetProducer && (
                                <div className="bg-brand-50 dark:bg-brand-900/10 p-5 rounded-2xl border border-brand-100 dark:border-brand-500/20 col-span-2">
                                    <label className="text-[8px] font-black text-brand-600 dark:text-brand-500 uppercase tracking-widest block mb-1">Atribuído para Produção</label>
                                    <p className="text-sm font-bold text-brand-700 dark:text-brand-400 flex items-center gap-2">
                                        <Truck size={14} /> 
                                        {selectedOrderDetails.targetProducer === 'atila' ? 'Seu Átila' : 'Dudu'}
                                    </p>
                                </div>
                            )}
                            <div className="bg-gray-50 dark:bg-dark-900 p-5 rounded-2xl border border-gray-100 dark:border-zinc-700/50 col-span-2">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1">Descrição</label>
                                <p className="text-sm text-gray-700 dark:text-zinc-300 italic">"{selectedOrderDetails.description || 'Sem descrição.'}"</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h4 className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Produtos</h4>
                        <div className="space-y-3">
                            {selectedOrderDetails.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-gray-50 dark:bg-dark-900 p-4 rounded-2xl border border-gray-100 dark:border-zinc-700/50 shadow-sm">
                                    <span className="text-sm font-bold text-gray-800 dark:text-zinc-200">{item.name}</span>
                                    <span className="bg-brand-600 text-white px-3 py-1 rounded-xl text-xs font-black">x{item.quantity}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h4 className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Arquivos Vinculados</h4>
                        <div className="grid grid-cols-3 gap-4">
                            {selectedOrderDetails.attachments.map(att => (
                                <div key={att.id} className="group aspect-square bg-gray-100 dark:bg-dark-900 rounded-2xl border border-gray-200 dark:border-zinc-700 overflow-hidden relative shadow-sm transition-all hover:border-brand-500/50">
                                    {att.type === 'image' ? (
                                        <img src={att.url} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
                                            <FileText size={32} className="text-gray-400" />
                                            <span className="text-[8px] font-bold text-gray-500 mt-2 truncate w-full px-1">{att.name}</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <a href={att.url} download={att.name} className="bg-white text-dark-900 p-2.5 rounded-full shadow-xl hover:scale-110 transition-transform"><Download size={18} /></a>
                                    </div>
                                </div>
                            ))}
                            {selectedOrderDetails.attachments.length === 0 && <p className="text-xs text-gray-400 italic">Nenhum arquivo anexado ainda.</p>}
                        </div>
                    </section>
                </div>

                {/* Lado Direito: Chat Específico do Pedido */}
                <div className="flex-1 flex flex-col bg-gray-50 dark:bg-dark-900/30">
                    <div className="p-4 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-zinc-700 flex items-center justify-between">
                        <h4 className="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                            Chat de Produção
                        </h4>
                    </div>

                    {/* Área de Mensagens */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {orderMessages.map(msg => {
                            const isMe = msg.userId === user?.id;
                            return (
                                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    <div className={`flex items-baseline gap-2 mb-1 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <span className="text-[9px] font-black text-gray-500 dark:text-zinc-500 uppercase">{msg.userName}</span>
                                        <span className="text-[8px] text-gray-400 dark:text-zinc-600">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div className={`p-3 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                                        isMe ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-white dark:bg-dark-800 text-gray-800 dark:text-zinc-200 rounded-tl-none border border-gray-200 dark:border-zinc-700'
                                    }`}>
                                        {msg.attachment && (
                                            <div className="mb-2 rounded-xl overflow-hidden border border-black/10">
                                                {msg.attachment.type === 'image' ? (
                                                    <img src={msg.attachment.url} className="max-w-full" />
                                                ) : (
                                                    <div className="bg-black/20 p-2.5 rounded-lg flex items-center gap-2 text-[10px] font-bold">
                                                        <FileText size={16} /> <span className="truncate underline">{msg.attachment.name}</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {msg.content}
                                    </div>
                                </div>
                            );
                        })}
                        {orderMessages.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center p-10">
                                <div className="w-16 h-16 bg-gray-100 dark:bg-dark-800 rounded-full flex items-center justify-center text-gray-300 mb-4 shadow-inner"><Send size={32} /></div>
                                <p className="text-sm font-bold text-gray-400">Inicie uma conversa sobre este pedido.</p>
                                <p className="text-xs text-gray-400 italic">Centralize aqui a comunicação de arte e prazos.</p>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input de Chat */}
                    <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-dark-800 border-t border-gray-200 dark:border-zinc-700 space-y-3 shadow-2xl">
                        {chatAttachment && (
                            <div className="flex items-center justify-between bg-brand-50 dark:bg-brand-600/20 p-2 rounded-xl text-[10px] font-bold text-brand-600 dark:text-brand-500 border border-brand-100 dark:border-brand-500/30">
                                <span className="flex items-center gap-2"><Paperclip size={14} /> {chatAttachment.name}</span>
                                <button type="button" onClick={() => setChatAttachment(null)}><X size={14} /></button>
                            </div>
                        )}
                        <div className="flex gap-2">
                            <label className="bg-gray-100 dark:bg-dark-900 hover:bg-brand-600 hover:text-white p-3 rounded-2xl cursor-pointer text-gray-400 transition-all shadow-sm">
                                <Paperclip size={20} />
                                <input type="file" className="hidden" onChange={handleChatFileUpload} />
                            </label>
                            <input 
                                type="text"
                                value={chatInput}
                                onChange={e => setChatInput(e.target.value)}
                                placeholder="Fale sobre o pedido..."
                                className="flex-1 bg-gray-100 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-inner"
                            />
                            <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white p-3 rounded-2xl shadow-lg shadow-brand-600/20 active:scale-95 transition-all">
                                <Send size={20} />
                            </button>
                        </div>
                    </form>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* NOVO MODAL DE PEDIDO - UI MELHORADA */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-md overflow-hidden">
          <div className="bg-white dark:bg-dark-800 w-full max-w-3xl rounded-[2.5rem] border border-gray-200 dark:border-zinc-700 flex flex-col max-h-[95vh] shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-8 border-b border-gray-100 dark:border-zinc-700 flex justify-between items-center bg-gray-50/50 dark:bg-dark-900/50">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-600/30">
                        {isEditing ? <Edit2 size={24} /> : <Plus size={24} />}
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{isEditing ? 'Editar Pedido' : 'Novo Pedido'}</h3>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{isEditing ? `Atualizando informações #${currentOrder.id?.slice(0,6)}` : 'Inicie uma nova ordem de serviço'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {isEditing && currentOrder.id && (
                        <button 
                            type="button"
                            onClick={() => copyToClipboard(currentOrder.id!)} 
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${copiedId === currentOrder.id ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-zinc-300 hover:bg-brand-600 hover:text-white'}`}
                        >
                            {copiedId === currentOrder.id ? <Check size={14} /> : <Share2 size={14} />} {copiedId === currentOrder.id ? 'Copiado!' : 'Copiar Link'}
                        </button>
                    )}
                    <button onClick={() => setShowModal(false)} className="bg-gray-100 dark:bg-zinc-700 p-3 rounded-full hover:bg-red-500 hover:text-white transition-all duration-300 text-gray-400 dark:text-zinc-400 shadow-sm"><X size={20} /></button>
                </div>
            </div>

            <form onSubmit={handleSaveOrder} className="p-8 overflow-y-auto space-y-8 scroll-smooth">
              {/* Seção Cliente e Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Cliente / Empresa *</label>
                    <input required className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm" value={currentOrder.clientName} onChange={e => setCurrentOrder({...currentOrder, clientName: e.target.value})} placeholder="Nome completo do cliente" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Etapa do Processo</label>
                    <select className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm font-bold" value={currentOrder.status} onChange={e => setCurrentOrder({...currentOrder, status: e.target.value as OrderStatus})}>
                        <option value="art_creation">Criação de Arte</option>
                        <option value="waiting_payment">Aguardando Pagamento</option>
                        <option value="production">Em Produção</option>
                        <option value="ready">Pronto / Entrega</option>
                        <option value="pending">Pendente</option>
                    </select>
                  </div>
              </div>

              {/* Seção Prazo e Produção */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Prazo de Entrega</label>
                    <input type="date" className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm" value={currentOrder.deadline} onChange={e => setCurrentOrder({...currentOrder, deadline: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1 flex items-center gap-2"><UserCheck size={12}/> Atribuir Produção</label>
                    <select className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm font-bold" value={currentOrder.targetProducer} onChange={e => setCurrentOrder({...currentOrder, targetProducer: e.target.value as any})}>
                        <option value="">Ninguém (Aguardando)</option>
                        <option value="atila">Seu Átila</option>
                        <option value="dudu">Dudu</option>
                    </select>
                  </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Observações / Descrição</label>
                <textarea className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-gray-900 dark:text-white h-28 outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm resize-none" placeholder="Detalhes técnicos, acabamentos, etc..." value={currentOrder.description} onChange={e => setCurrentOrder({...currentOrder, description: e.target.value})} />
              </div>

              {/* Seção Produtos com Histórico */}
              <div className="space-y-4 bg-gray-50/50 dark:bg-dark-900/30 p-6 rounded-3xl border border-gray-100 dark:border-zinc-700/50">
                  <div className="flex justify-between items-center border-b border-gray-200 dark:border-zinc-700 pb-3 mb-4">
                      <h4 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest">Produtos / Itens</h4>
                      <span className="text-[10px] text-gray-400 font-bold">{currentOrder.items?.length || 0} itens adicionados</span>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <input list="product-history" placeholder="Buscar ou digitar produto..." className="w-full bg-white dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 shadow-sm" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                        <datalist id="product-history">
                            {productHistory.map((p, i) => <option key={i} value={p} />)}
                        </datalist>
                    </div>
                    <input type="number" className="w-24 bg-white dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 text-center text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 font-black shadow-sm" value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})} />
                    <button type="button" onClick={handleAddItem} className="bg-brand-600 hover:bg-brand-700 text-white p-4 rounded-2xl shadow-xl shadow-brand-600/30 transition-all active:scale-90"><Plus size={20} /></button>
                  </div>
                  <div className="space-y-2 mt-4 max-h-40 overflow-y-auto pr-1">
                    {currentOrder.items?.map((item, i) => (
                        <div key={i} className="flex justify-between items-center bg-white dark:bg-dark-900/50 p-4 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-sm animate-fade-in">
                            <span className="text-sm text-gray-800 dark:text-zinc-200 font-bold">{item.name}</span>
                            <div className="flex items-center gap-4">
                                <span className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 font-black px-3 py-1 rounded-xl text-xs">x{item.quantity}</span>
                                <button type="button" onClick={() => setCurrentOrder({...currentOrder, items: currentOrder.items?.filter((_, idx) => idx !== i)})} className="text-gray-400 hover:text-red-500 transition-colors p-1"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))}
                  </div>
              </div>

              {/* Seção Upload de Arquivos */}
              <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Arquivos de Referência / Arte</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="border-2 border-dashed border-gray-200 dark:border-zinc-700 rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-900/10 cursor-pointer transition-all group">
                          <input type="file" multiple className="hidden" onChange={handleStagedFileUpload} />
                          <div className="w-12 h-12 bg-gray-100 dark:bg-dark-900 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-brand-600 group-hover:text-white transition-all shadow-sm">
                              <Upload size={24} />
                          </div>
                          <span className="text-sm font-bold text-gray-700 dark:text-zinc-300">Subir Arquivos</span>
                          <span className="text-[10px] text-gray-400 uppercase tracking-widest">Imagens ou Documentos</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2 overflow-y-auto max-h-[120px]">
                          {stagedAttachments.map((att, idx) => (
                              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900">
                                  {att.type === 'image' ? (
                                      <img src={att.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                                          <FileText size={20} />
                                          <span className="text-[8px] truncate px-1 w-full text-center">{att.name}</span>
                                      </div>
                                  )}
                                  <button type="button" onClick={() => setStagedAttachments(prev => prev.filter((_, i) => i !== idx))} className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full shadow-lg"><X size={10}/></button>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-brand-600/30 transition-all active:scale-95 flex items-center justify-center gap-3 text-lg">
                <Save size={24} /> 
                {isEditing ? 'ATUALIZAR PEDIDO' : 'CONFIRMAR E GERAR LINK'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
