
import React, { useState } from 'react';
import { useStore } from '../store';
// Fix: Import Image as ImageIcon from lucide-react (FileImage was unused and ImageIcon was missing)
import { Image as ImageIcon, FileText, Download, Upload, Plus, X, Trash2, Search, LayoutGrid, List } from 'lucide-react';

export const Media: React.FC = () => {
  const { orders, addAttachment, removeAttachment, user } = useStore();
  const [showUpload, setShowUpload] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const allAttachments = orders.flatMap(order => 
    order.attachments.map(att => ({ ...att, orderId: order.id, clientName: order.clientName }))
  );

  const filteredAttachments = allAttachments.filter(att => 
    att.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    att.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && user) {
          const targetId = selectedOrderId || 'media_pool';
          const type = file.type.startsWith('image') ? 'image' : 'document';
          await addAttachment(targetId, file, type, user.name);
          setShowUpload(false);
      }
  };

  const handleDelete = (orderId: string, attId: string) => {
      if(confirm("Deseja realmente excluir este arquivo da galeria?")) {
          removeAttachment(orderId, attId);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Galeria de Mídia</h2>
            <p className="text-gray-500 dark:text-zinc-500 text-sm">Central de arquivos de todos os pedidos.</p>
          </div>
          <button onClick={() => setShowUpload(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-brand-600/20 active:scale-95 transition-all">
              <Upload size={18} /> Subir Novo Arquivo
          </button>
      </div>

      <div className="bg-white dark:bg-dark-800 p-4 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col md:flex-row gap-4 shadow-sm items-center">
          <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500" size={18} />
              <input type="text" placeholder="Filtrar por nome do arquivo ou cliente..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600" />
          </div>
          <div className="flex bg-gray-100 dark:bg-dark-900 p-1 rounded-xl border border-gray-200 dark:border-zinc-700">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-zinc-700 text-brand-600 dark:text-white shadow-sm' : 'text-gray-400'}`} title="Grade"><LayoutGrid size={18}/></button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-zinc-700 text-brand-600 dark:text-white shadow-sm' : 'text-gray-400'}`} title="Lista"><List size={18}/></button>
          </div>
      </div>
      
      {filteredAttachments.length === 0 ? (
        <div className="text-center py-40 bg-white dark:bg-dark-800 rounded-3xl border border-gray-200 dark:border-zinc-700 border-dashed">
            <div className="w-20 h-20 bg-gray-50 dark:bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300 dark:text-zinc-700">
                <ImageIcon size={40} />
            </div>
            <p className="text-gray-500 dark:text-zinc-500 font-bold">Nenhum arquivo encontrado.</p>
        </div>
      ) : (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredAttachments.map(att => (
              <div key={att.id} className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 overflow-hidden group shadow-sm hover:shadow-xl transition-all hover:border-brand-500/50">
                <div className="aspect-square bg-gray-50 dark:bg-dark-900 flex items-center justify-center relative">
                  {att.type === 'image' ? (
                      <img src={att.url} alt={att.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                      <div className="flex flex-col items-center gap-2">
                        <FileText size={42} className="text-gray-300 dark:text-zinc-700" />
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{att.name.split('.').pop()}</span>
                      </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <a href={att.url} download={att.name} className="bg-brand-600 text-white p-2.5 rounded-full shadow-xl hover:scale-110 transition-transform">
                          <Download size={18} />
                      </a>
                      <button onClick={() => handleDelete(att.orderId, att.id)} className="bg-red-600 text-white p-2.5 rounded-full shadow-xl hover:scale-110 transition-transform" title="Excluir Arquivo">
                          <Trash2 size={18} />
                      </button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-bold text-gray-800 dark:text-white truncate mb-1">{att.name}</p>
                  <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] text-brand-600 dark:text-brand-500 font-black uppercase truncate">{att.clientName}</span>
                      <div className="flex justify-between items-center text-[8px] text-gray-400 dark:text-zinc-600">
                          <span>{att.senderName?.split(' ')[0] || 'Sistema'}</span>
                          <span>{new Date(att.createdAt).toLocaleDateString()}</span>
                      </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-dark-900/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-200 dark:border-zinc-700">
                <tr>
                  <th className="px-6 py-4">Arquivo</th>
                  <th className="px-6 py-4">Cliente / Pedido</th>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Enviado por</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-700">
                {filteredAttachments.map(att => (
                  <tr key={att.id} className="hover:bg-gray-50 dark:hover:bg-dark-900/30 transition-colors group">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-dark-900 overflow-hidden flex items-center justify-center border border-gray-200 dark:border-zinc-700">
                        {att.type === 'image' ? (
                          <img src={att.url} className="w-full h-full object-cover" />
                        ) : (
                          <FileText size={18} className="text-gray-400" />
                        )}
                      </div>
                      <span className="text-sm font-bold text-gray-800 dark:text-white truncate max-w-[200px]">{att.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-brand-600 dark:text-brand-500 font-black uppercase">{att.clientName}</span>
                      <p className="text-[10px] text-gray-400 font-mono">#{att.orderId.slice(0,6)}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-zinc-500">
                      {new Date(att.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-zinc-500">
                      {att.senderName || 'Sistema'}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <a href={att.url} download={att.name} className="inline-flex p-2 rounded-lg bg-gray-100 dark:bg-dark-900 text-gray-600 dark:text-zinc-400 hover:bg-brand-600 hover:text-white transition-all">
                        <Download size={16} />
                      </a>
                      <button onClick={() => handleDelete(att.orderId, att.id)} className="inline-flex p-2 rounded-lg bg-gray-100 dark:bg-dark-900 text-gray-600 dark:text-zinc-400 hover:bg-red-600 hover:text-white transition-all">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {showUpload && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white dark:bg-dark-800 w-full max-w-md p-6 rounded-3xl border border-gray-200 dark:border-zinc-700 shadow-2xl animate-fade-in">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Upload de Mídia</h3>
                      <button onClick={() => setShowUpload(false)} className="text-gray-400 dark:text-zinc-400 hover:text-red-500 dark:hover:text-white transition-all"><X size={24} /></button>
                  </div>
                  <div className="space-y-4">
                      <div>
                          <label className="text-[10px] font-black text-gray-500 dark:text-zinc-500 uppercase block mb-1 tracking-widest">Vincular a Pedido (Opcional):</label>
                          <select className="w-full bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-xl p-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600" value={selectedOrderId} onChange={e => setSelectedOrderId(e.target.value)}>
                              <option value="">Não vincular (Geral)</option>
                              {orders.map(o => (<option key={o.id} value={o.id}>{o.clientName} (#{o.id.slice(0,6)})</option>))}
                          </select>
                      </div>
                      <div className="p-10 border-2 border-dashed border-gray-200 dark:border-zinc-700 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 hover:border-brand-500 transition-all cursor-pointer relative group">
                          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFile} />
                          <div className="w-12 h-12 bg-gray-100 dark:bg-zinc-700 rounded-full flex items-center justify-center text-gray-400 dark:text-zinc-400 group-hover:bg-brand-600 group-hover:text-white transition-all">
                              <Plus size={24} />
                          </div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">Selecionar Arquivo</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Imagens ou Documentos</p>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
