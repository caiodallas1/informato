
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Receipt } from '../types';
import { CreditCard, Calendar, Image as ImageIcon, Download, Trash2, Clipboard, Plus, X, Search, Package } from 'lucide-react';

export const Finance: React.FC = () => {
  const { receipts, addReceipt, deleteReceipt, user } = useStore();
  const [activeMonth, setActiveMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [activeDay, setActiveDay] = useState(new Date().toISOString().slice(0, 10)); // YYYY-MM-DD
  const [showUpload, setShowUpload] = useState(false);
  const [manualOrderId, setManualOrderId] = useState('');

  // Group receipts by day for the selected month
  const monthReceipts = receipts.filter(r => r.month === activeMonth);
  const dailyReceipts = receipts.filter(r => r.day === activeDay);

  const months = Array.from(new Set(receipts.map(r => r.month))).sort().reverse();
  if (!months.includes(activeMonth)) months.unshift(activeMonth);

  const days = Array.from(new Set(monthReceipts.map(r => r.day))).sort().reverse();

  // Clipboard Paste Support
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf("image") !== -1) {
                const blob = items[i].getAsFile();
                if (blob) {
                    const orderIdPrompt = prompt("Digite o número do pedido para este comprovante (Opcional):");
                    
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const base64 = event.target?.result as string;
                        const newReceipt: Receipt = {
                            id: Date.now().toString(),
                            url: base64,
                            fileName: `PIX_${new Date().getTime()}.png`,
                            createdAt: new Date().toISOString(),
                            month: activeMonth,
                            day: activeDay,
                            uploaderName: user?.name || 'Sistema',
                            orderId: orderIdPrompt || undefined
                        };
                        addReceipt(newReceipt);
                        alert("Comprovante colado com sucesso!");
                    };
                    reader.readAsDataURL(blob);
                }
            }
        }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [activeMonth, activeDay, user, addReceipt]);

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = () => {
              const newReceipt: Receipt = {
                  id: Date.now().toString(),
                  url: reader.result as string,
                  fileName: file.name,
                  createdAt: new Date().toISOString(),
                  month: activeMonth,
                  day: activeDay,
                  uploaderName: user?.name || 'Sistema',
                  orderId: manualOrderId || undefined
              };
              addReceipt(newReceipt);
              setShowUpload(false);
              setManualOrderId('');
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <CreditCard className="text-brand-500" /> Financeiro: Comprovantes PIX
            </h2>
            <p className="text-zinc-500 text-sm">Gerencie os comprovantes de pagamento recebidos.</p>
          </div>
          <div className="flex gap-2">
              <button onClick={() => setShowUpload(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-brand-600/20">
                  <Plus size={20} /> Adicionar
              </button>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Dates */}
          <div className="lg:col-span-1 space-y-6">
              <div className="bg-dark-800 p-4 rounded-2xl border border-zinc-700">
                  <label className="text-[10px] font-black text-zinc-500 uppercase block mb-3">Filtrar Mês</label>
                  <select 
                    value={activeMonth} 
                    onChange={e => setActiveMonth(e.target.value)}
                    className="w-full bg-dark-900 border border-zinc-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-brand-600"
                  >
                      {months.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
              </div>

              <div className="bg-dark-800 rounded-2xl border border-zinc-700 overflow-hidden">
                  <div className="p-4 border-b border-zinc-700 bg-dark-900/50 flex items-center gap-2 text-white font-bold text-sm">
                      <Calendar size={16} className="text-brand-500" /> Dias com Comprovantes
                  </div>
                  <div className="max-h-64 overflow-y-auto p-2 space-y-1">
                      {days.length === 0 && <p className="text-center py-4 text-xs text-zinc-600 italic">Nenhum dia registrado.</p>}
                      {days.map(d => (
                          <button 
                            key={d} 
                            onClick={() => setActiveDay(d)}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeDay === d ? 'bg-brand-600 text-white shadow-md' : 'text-zinc-500 hover:bg-zinc-700'}`}
                          >
                              {new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                          </button>
                      ))}
                      <div className="pt-2 border-t border-zinc-700 mt-2">
                        <input type="date" value={activeDay} onChange={e => setActiveDay(e.target.value)} className="w-full bg-dark-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" />
                      </div>
                  </div>
              </div>
              
              <div className="bg-brand-600/10 p-4 rounded-2xl border border-brand-500/20">
                  <div className="flex items-center gap-2 text-brand-500 font-bold text-xs mb-2">
                      <Clipboard size={14} /> Dica de Agilidade
                  </div>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">
                      Você pode **colar (Ctrl+V)** uma imagem do comprovante diretamente nesta aba para salvá-la instantaneamente no dia selecionado.
                  </p>
              </div>
          </div>

          {/* Main Area - Receipts Gallery */}
          <div className="lg:col-span-3">
              <div className="bg-dark-800 rounded-3xl border border-zinc-700 min-h-[500px] flex flex-col overflow-hidden">
                  <div className="p-6 border-b border-zinc-700 bg-dark-900/50 flex justify-between items-center">
                      <div>
                          <h3 className="text-xl font-bold text-white">Comprovantes de {new Date(activeDay + 'T12:00:00').toLocaleDateString()}</h3>
                          <p className="text-xs text-zinc-500">Total: {dailyReceipts.length} arquivos</p>
                      </div>
                      {dailyReceipts.length > 0 && (
                          <button onClick={() => alert("Função em desenvolvimento: Baixar todo o dia")} className="text-xs bg-zinc-700 hover:bg-brand-600 text-white px-4 py-2 rounded-lg font-bold transition-all">
                              Baixar Todos (.ZIP)
                          </button>
                      )}
                  </div>

                  <div className="p-6 flex-1 overflow-y-auto">
                      {dailyReceipts.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-zinc-700 space-y-4">
                              <ImageIcon size={64} className="opacity-20" />
                              <div className="text-center">
                                  <p className="text-lg font-bold">Nenhum comprovante hoje.</p>
                                  <p className="text-sm">Clique em adicionar ou cole uma imagem aqui.</p>
                              </div>
                          </div>
                      ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
                              {dailyReceipts.map(r => (
                                  <div key={r.id} className="group bg-dark-900 rounded-2xl border border-zinc-700 overflow-hidden shadow-lg transition-all hover:border-brand-500/50">
                                      <div className="aspect-[3/4] relative bg-black flex items-center justify-center overflow-hidden">
                                          <img src={r.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                              <a href={r.url} download={r.fileName} className="bg-brand-600 text-white p-3 rounded-full shadow-xl hover:scale-110 transition-transform">
                                                  <Download size={20} />
                                              </a>
                                              <button onClick={() => { if(confirm("Apagar comprovante?")) deleteReceipt(r.id) }} className="bg-red-600 text-white p-2 rounded-full hover:scale-110 transition-transform">
                                                  <Trash2 size={16} />
                                              </button>
                                          </div>
                                      </div>
                                      <div className="p-3">
                                          <p className="text-[10px] font-bold text-white truncate mb-1">{r.fileName}</p>
                                          <div className="flex justify-between items-center mb-1">
                                              <span className="text-[8px] text-zinc-500 uppercase">{r.uploaderName}</span>
                                              <span className="text-[8px] text-zinc-600">{new Date(r.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                          </div>
                                          {r.orderId && (
                                              <div className="bg-brand-600/20 text-brand-500 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 justify-center">
                                                  <Package size={10} /> Pedido #{r.orderId}
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      </div>

      {showUpload && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-dark-800 w-full max-w-sm p-6 rounded-3xl border border-zinc-700 shadow-2xl animate-fade-in">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-white">Adicionar Comprovante</h3>
                      <button onClick={() => setShowUpload(false)} className="text-zinc-400 hover:text-white"><X size={24} /></button>
                  </div>
                  <div className="space-y-6">
                      
                      <div>
                          <label className="text-[10px] font-black text-zinc-500 uppercase block mb-1">Número do Pedido (Opcional)</label>
                          <input 
                              type="text" 
                              value={manualOrderId}
                              onChange={e => setManualOrderId(e.target.value)}
                              placeholder="Ex: 173998"
                              className="w-full bg-dark-900 border border-zinc-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-brand-600"
                          />
                      </div>

                      <div className="p-8 border-2 border-dashed border-zinc-700 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 hover:border-brand-500 transition-colors cursor-pointer relative group">
                          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*,application/pdf" onChange={handleManualUpload} />
                          <div className="w-16 h-16 bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 group-hover:bg-brand-600 group-hover:text-white transition-all">
                              <Plus size={32} />
                          </div>
                          <div>
                              <p className="text-sm font-bold text-white">Escolher Arquivo</p>
                              <p className="text-[10px] text-zinc-500 mt-1">Imagens ou PDF suportados.</p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
