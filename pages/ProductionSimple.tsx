import React from 'react';
import { useStore } from '../store';
import { Package, CheckCircle } from 'lucide-react';

export const ProductionSimple: React.FC = () => {
  const { orders, updateOrderStatus, logout, user } = useStore();

  // Filter only orders that are in production or ready
  const activeOrders = orders.filter(o => o.status === 'production');
  const finishedOrders = orders.filter(o => o.status === 'ready');

  return (
    <div className="min-h-screen bg-dark-950 p-6 flex flex-col">
      <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
          <div>
              <h1 className="text-4xl font-bold text-white mb-2">Produção - {user?.name}</h1>
              <p className="text-xl text-zinc-400">Toque no pedido para finalizar.</p>
          </div>
          <button onClick={logout} className="bg-zinc-800 text-zinc-300 px-6 py-3 rounded-xl text-xl font-bold">
              Sair
          </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Active Column */}
          <div className="space-y-4">
              <h2 className="text-2xl font-bold text-orange-500 flex items-center gap-2">
                  <Package size={32} />
                  Fila de Produção ({activeOrders.length})
              </h2>
              {activeOrders.length === 0 && <p className="text-zinc-500 text-lg">Nenhum pedido na fila.</p>}
              
              {activeOrders.map(order => (
                  <div key={order.id} className="bg-dark-800 p-6 rounded-2xl border-l-8 border-orange-500 shadow-lg">
                      <div className="flex justify-between items-start mb-4">
                          <h3 className="text-3xl font-bold text-white">{order.clientName}</h3>
                          <span className="text-xl text-zinc-500">#{order.id.slice(0,4)}</span>
                      </div>
                      
                      <div className="bg-dark-900 p-4 rounded-xl mb-6">
                          <p className="text-zinc-300 text-lg mb-2">{order.description}</p>
                          <div className="space-y-1">
                              {order.items.map((item, i) => (
                                  <div key={i} className="text-xl font-medium text-white">
                                      {item.quantity}x {item.name}
                                  </div>
                              ))}
                          </div>
                      </div>

                      <button 
                          onClick={() => updateOrderStatus(order.id, 'ready')}
                          className="w-full bg-green-600 hover:bg-green-700 text-white text-2xl font-bold py-6 rounded-xl flex items-center justify-center gap-3 transition-transform active:scale-95"
                      >
                          <CheckCircle size={32} />
                          MARCAR COMO PRONTO
                      </button>
                  </div>
              ))}
          </div>

          {/* Finished Column */}
          <div className="space-y-4 opacity-60">
               <h2 className="text-2xl font-bold text-green-500 flex items-center gap-2">
                  <CheckCircle size={32} />
                  Finalizados Hoje
              </h2>
              {finishedOrders.slice(0, 5).map(order => (
                  <div key={order.id} className="bg-dark-900 p-4 rounded-xl border border-zinc-800">
                      <h3 className="text-xl font-bold text-zinc-400">{order.clientName}</h3>
                      <p className="text-green-500 font-bold">PRONTO</p>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};