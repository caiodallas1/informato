
import React, { useState } from 'react';
import { useStore } from '../store';
import { Package, CheckCircle, AlertTriangle, MessageCircle, X, ChevronDown, ChevronUp } from 'lucide-react';

export const ProductionAtila: React.FC = () => {
  const { orders, updateOrderStatus, addMessage, user, logout } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [msgText, setMsgText] = useState('');

  const myOrders = orders.filter(o => o.targetProducer === 'atila' && (o.status === 'production' || o.status === 'pending'));

  const handleSendMsg = (chatId: string) => {
      if (!msgText.trim()) return;
      addMessage({ id: Date.now().toString(), chatId, userId: user!.id, userName: user!.name, content: msgText, timestamp: new Date().toISOString() });
      setMsgText('');
      alert("Mensagem enviada!");
  };

  return (
    <div className="min-h-screen bg-dark-950 p-6 font-sans">
      <div className="flex justify-between items-center mb-10 bg-dark-800 p-6 rounded-2xl border border-zinc-700 shadow-xl">
          <div><h1 className="text-5xl font-black text-white">PEDIDOS DO SEU ÁTILA</h1><p className="text-2xl text-zinc-400 mt-2">Veja o que precisa ser feito hoje</p></div>
          <button onClick={logout} className="bg-red-600 text-white text-3xl font-bold px-10 py-5 rounded-3xl">SAIR</button>
      </div>

      <div className="grid grid-cols-1 gap-8">
          {myOrders.length === 0 && <div className="text-center py-40 bg-dark-900 rounded-3xl border border-zinc-800"><p className="text-4xl text-zinc-600 font-bold">Nenhum pedido novo no momento.</p></div>}
          {myOrders.map(order => (
              <div key={order.id} className={`bg-dark-800 p-8 rounded-3xl border-l-[20px] shadow-2xl ${order.status === 'pending' ? 'border-red-600' : 'border-orange-500'}`}>
                  <div className="flex justify-between items-start">
                      <div className="flex-1">
                          <h2 className="text-6xl font-black text-white mb-2">{order.clientName}</h2>
                          <div className="flex gap-4 mb-6">
                              <span className="bg-dark-950 text-zinc-400 px-4 py-2 rounded-xl text-2xl">ID: #{order.id.slice(0, 4)}</span>
                              {order.status === 'pending' && <span className="bg-red-600 text-white px-4 py-2 rounded-xl text-2xl font-bold">PENDENTE</span>}
                          </div>
                          <div className="bg-dark-950 p-6 rounded-2xl border border-zinc-700 mb-6">
                              <p className="text-3xl text-zinc-200 leading-relaxed mb-4 font-medium">{order.description}</p>
                              <div className="space-y-4">
                                  {order.items.map((it, i) => (<div key={i} className="text-4xl text-white font-bold flex items-center gap-4"><div className="w-16 h-16 bg-brand-600 rounded-full flex items-center justify-center">{it.quantity}</div> {it.name}</div>))}
                              </div>
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <button onClick={() => updateOrderStatus(order.id, 'ready')} className="bg-green-600 text-white text-3xl font-black py-8 rounded-3xl shadow-lg flex items-center justify-center gap-4 active:scale-95 transition-all"><CheckCircle size={48} /> PRONTO!</button>
                      <button onClick={() => setSelectedOrder(order)} className="bg-blue-600 text-white text-3xl font-black py-8 rounded-3xl shadow-lg flex items-center justify-center gap-4 active:scale-95 transition-all"><MessageCircle size={48} /> AVISAR ALGO</button>
                      <button onClick={() => { const m = prompt("Qual o motivo da pendência?"); if(m) updateOrderStatus(order.id, 'pending', m); }} className="bg-zinc-700 text-white text-3xl font-black py-8 rounded-3xl shadow-lg flex items-center justify-center gap-4 active:scale-95 transition-all"><AlertTriangle size={48} /> PENDENTE</button>
                  </div>
              </div>
          ))}
      </div>

      {selectedOrder && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-6">
              <div className="bg-dark-800 w-full max-w-4xl p-10 rounded-3xl border-4 border-zinc-700">
                  <h3 className="text-4xl font-bold text-white mb-6">Mandar mensagem sobre: {selectedOrder.clientName}</h3>
                  <textarea className="w-full h-60 bg-dark-900 text-4xl p-6 text-white rounded-2xl mb-6 border border-zinc-600" value={msgText} onChange={e => setMsgText(e.target.value)} placeholder="Escreva aqui..." />
                  <div className="grid grid-cols-2 gap-6">
                      <button onClick={() => handleSendMsg(selectedOrder.chatId)} className="bg-brand-600 text-white text-4xl font-bold py-8 rounded-3xl">ENVIAR</button>
                      <button onClick={() => setSelectedOrder(null)} className="bg-zinc-700 text-white text-4xl font-bold py-8 rounded-3xl">FECHAR</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
