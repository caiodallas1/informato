
import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { ChatMessage, Attachment } from '../types';
import { Send, Hash, User as UserIcon, Paperclip, X, FileText, Image as ImageIcon, Info } from 'lucide-react';

export const Chat: React.FC = () => {
  const { user, messages, addMessage, orders } = useStore();
  const [activeChat, setActiveChat] = useState<string>('general');
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const myActiveOrders = orders.filter(o => o.responsibleId === user?.id && o.status !== 'ready');
  const filteredMessages = messages.filter(m => m.chatId === activeChat);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [filteredMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachment) || !user) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      chatId: activeChat,
      userId: user.id,
      userName: user.name,
      content: inputText,
      timestamp: new Date().toISOString(),
      attachment: attachment || undefined
    };

    await addMessage(newMessage);
    setInputText('');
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

  const getAvatar = (userId: string) => {
      if (userId === 'sys') return null;
      if (userId === user?.id && user.avatar) return user.avatar;
      return `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`;
  };

  const formatDate = (isoString: string) => {
      const date = new Date(isoString);
      const today = new Date();
      const isToday = date.toDateString() === today.toDateString();
      const timeStr = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      if (isToday) return timeStr;
      return `${date.toLocaleDateString()} ${timeStr}`;
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-4">
      <div className="w-64 bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col hidden md:flex shadow-sm">
        <div className="p-5 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50">
          <h3 className="font-bold text-gray-900 dark:text-white">Conversas</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <button
            onClick={() => setActiveChat('general')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${
              activeChat === 'general' ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'text-gray-500 dark:text-zinc-500 hover:bg-gray-100 dark:hover:bg-zinc-700/50'
            }`}
          >
            <Hash size={18} />
            <span className="font-bold text-sm">Canal Geral</span>
          </button>
          
          <div className="pt-6 pb-2 px-4 text-[10px] font-black text-gray-400 dark:text-zinc-600 uppercase tracking-widest">
            Meus Pedidos Ativos
          </div>
          {myActiveOrders.length === 0 && <p className="px-4 text-xs text-gray-400 italic py-2">Nenhum pedido seu ativo.</p>}
          {myActiveOrders.map(order => (
            <button
              key={order.id}
              onClick={() => setActiveChat(order.chatId)}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs truncate transition-all ${
                activeChat === order.chatId ? 'bg-gray-100 dark:bg-zinc-700 text-gray-900 dark:text-white border-l-4 border-brand-500 font-bold' : 'text-gray-500 dark:text-zinc-500 hover:text-gray-900 dark:hover:text-zinc-300'
              }`}
            >
              <span className="opacity-50 font-mono">#{order.id.slice(0, 4)}</span> - {order.clientName}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            {activeChat === 'general' ? <Hash size={20} className="text-brand-500" /> : <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />}
            {activeChat === 'general' ? 'Chat da Gráfica' : `Pedido: ${orders.find(o => o.chatId === activeChat)?.clientName || ''}`}
          </h3>
          {activeChat !== 'general' && <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono">ID: {activeChat}</span>}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50 dark:bg-dark-950/20">
          {filteredMessages.map(msg => {
            const isMe = msg.userId === user?.id;
            const isSystem = msg.userId === 'sys' || msg.isSystem;
            const avatar = getAvatar(msg.userId);

            if (isSystem) {
                return (
                    <div key={msg.id} className="flex justify-center my-4 animate-fade-in">
                        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 px-6 py-2 rounded-full flex items-center gap-3 shadow-sm">
                            <Info size={14} className="text-orange-600 dark:text-orange-400" />
                            <span className="text-xs font-bold text-orange-800 dark:text-orange-300 uppercase tracking-wide">{msg.content}</span>
                            <span className="text-[9px] text-orange-400 dark:text-orange-600 font-mono">{formatDate(msg.timestamp)}</span>
                        </div>
                    </div>
                );
            }

            return (
              <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className="flex-shrink-0">
                    {avatar ? (
                        <img src={avatar} className="w-10 h-10 rounded-full bg-gray-100 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 shadow-sm" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white"><Info size={18} /></div>
                    )}
                </div>

                <div className={`flex flex-col max-w-[75%] ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-gray-400 dark:text-zinc-500 mb-1 font-bold">{msg.userName}</span>
                  <div className={`rounded-2xl p-4 shadow-sm border ${
                    isMe ? 'bg-brand-600 text-white border-brand-700 rounded-tr-none' : 'bg-white dark:bg-zinc-800 text-gray-800 dark:text-zinc-200 border-gray-200 dark:border-zinc-700 rounded-tl-none'
                  }`}>
                    {msg.attachment && (
                        <div className="mb-3 rounded-lg overflow-hidden border border-black/10">
                            {msg.attachment.type === 'image' ? (
                                <img src={msg.attachment.url} alt="Anexo" className="max-w-full" />
                            ) : (
                                <div className="bg-black/10 p-3 rounded-lg flex items-center gap-3">
                                    <FileText size={24} className="text-gray-400" />
                                    <a href={msg.attachment.url} download={msg.attachment.name} className="underline text-xs font-bold truncate">
                                        {msg.attachment.name}
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  <span className="text-[9px] text-gray-400 dark:text-zinc-600 mt-1 uppercase font-bold tracking-widest">{formatDate(msg.timestamp)}</span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-gray-200 dark:border-zinc-700 bg-white dark:bg-dark-900/50">
          {attachment && (
              <div className="mb-3 flex items-center gap-2 bg-brand-50 dark:bg-brand-600/10 p-2 rounded-xl text-[10px] text-brand-600 dark:text-brand-500 w-fit border border-brand-200 dark:border-brand-500/20 font-bold">
                  <Paperclip size={14} />
                  <span className="truncate max-w-[250px]">{attachment.name}</span>
                  <button type="button" onClick={() => setAttachment(null)} className="hover:text-red-500"><X size={14} /></button>
              </div>
          )}
          <div className="flex gap-3">
             <label className="cursor-pointer bg-gray-100 dark:bg-zinc-800 hover:bg-brand-600 hover:text-white text-gray-400 rounded-xl px-4 py-2 flex items-center justify-center transition-all group shadow-sm border border-gray-200 dark:border-zinc-700">
                 <Paperclip size={20} />
                 <input type="file" className="hidden" onChange={handleFileUpload} />
             </label>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escreva uma mensagem..."
              className="flex-1 bg-white dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all shadow-sm"
            />
            <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white px-5 rounded-xl transition-all shadow-lg shadow-brand-600/20 active:scale-95">
              <Send size={20} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
