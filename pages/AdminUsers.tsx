
import React, { useState } from 'react';
import { useStore } from '../store';
import { Role, User, UserPermissions } from '../types';
import { Trash2, UserPlus, ShieldCheck } from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const { usersList, createUser, deleteUser, user } = useStore();
  const [newUser, setNewUser] = useState({ 
    name: '', 
    email: '', 
    role: 'design' as Role,
    permissions: { canDeleteOrders: false, canEditFinance: false, canManageTeam: false }
  });

  const handleAdd = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newUser.email || !newUser.name) return;

      const userToAdd: User = {
          id: Date.now().toString(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.email}`,
          permissions: newUser.role === 'admin' ? { canDeleteOrders: true, canEditFinance: true, canManageTeam: true } : newUser.permissions
      };

      createUser(userToAdd);
      setNewUser({ 
          name: '', 
          email: '', 
          role: 'design', 
          permissions: { canDeleteOrders: false, canEditFinance: false, canManageTeam: false } 
      });
  };

  const togglePerm = (perm: keyof UserPermissions) => {
      setNewUser({
          ...newUser,
          permissions: { ...newUser.permissions, [perm]: !newUser.permissions[perm] }
      });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col">
          <h2 className="text-2xl font-bold text-white">Gestão de Equipe</h2>
          <p className="text-zinc-500 text-sm">Controle quem acessa o sistema e o que cada um pode fazer.</p>
      </div>

      <div className="bg-dark-800 p-6 rounded-3xl border border-zinc-700 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <UserPlus size={20} className="text-brand-500" />
              Novo Colaborador
          </h3>
          <form onSubmit={handleAdd} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase block mb-1">Nome Completo</label>
                      <input type="text" className="w-full bg-dark-900 border border-zinc-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-brand-600" 
                          value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})}
                      />
                  </div>
                  <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase block mb-1">Email de Acesso</label>
                      <input type="email" className="w-full bg-dark-900 border border-zinc-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-brand-600" 
                          value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})}
                      />
                  </div>
                  <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase block mb-1">Cargo / Função</label>
                      <select className="w-full bg-dark-900 border border-zinc-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-brand-600"
                          value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as Role})}
                      >
                          <option value="admin">Admin (Acesso Total)</option>
                          <option value="atendimento">Atendimento</option>
                          <option value="design">Designer</option>
                          <option value="production_atila">Produção (Sr. Átila)</option>
                          <option value="production_dudu">Produção (Dudu)</option>
                      </select>
                  </div>
              </div>

              {newUser.role !== 'admin' && (
                  <div className="bg-dark-900/50 p-4 rounded-2xl border border-zinc-700 space-y-4">
                      <h4 className="text-xs font-bold text-brand-500 flex items-center gap-2">
                          <ShieldCheck size={16} /> Permissões Especiais
                      </h4>
                      <div className="flex flex-wrap gap-4">
                          <label className="flex items-center gap-2 cursor-pointer group">
                              <input type="checkbox" checked={newUser.permissions.canDeleteOrders} onChange={() => togglePerm('canDeleteOrders')} className="w-4 h-4 rounded accent-brand-600" />
                              <span className="text-sm text-zinc-400 group-hover:text-white transition-colors">Pode excluir pedidos</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer group">
                              <input type="checkbox" checked={newUser.permissions.canEditFinance} onChange={() => togglePerm('canEditFinance')} className="w-4 h-4 rounded accent-brand-600" />
                              <span className="text-sm text-zinc-400 group-hover:text-white transition-colors">Pode editar financeiro</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer group">
                              <input type="checkbox" checked={newUser.permissions.canManageTeam} onChange={() => togglePerm('canManageTeam')} className="w-4 h-4 rounded accent-brand-600" />
                              <span className="text-sm text-zinc-400 group-hover:text-white transition-colors">Pode gerenciar equipe</span>
                          </label>
                      </div>
                  </div>
              )}

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-black py-3 rounded-xl shadow-lg transition-all active:scale-95">
                  CADASTRAR COLABORADOR
              </button>
          </form>
      </div>

      <div className="bg-dark-800 rounded-3xl border border-zinc-700 overflow-hidden shadow-xl">
          <table className="w-full text-left">
              <thead className="bg-dark-900 text-zinc-500 text-[10px] font-black uppercase tracking-widest border-b border-zinc-700">
                  <tr>
                      <th className="px-6 py-5">Colaborador</th>
                      <th className="px-6 py-5">Função</th>
                      <th className="px-6 py-5">Permissões</th>
                      <th className="px-6 py-5 text-right">Ações</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-zinc-700">
                  {usersList.map(u => (
                      <tr key={u.id} className="hover:bg-zinc-700/20 transition-colors">
                          <td className="px-6 py-4 flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden border border-zinc-600">
                                  <img src={u.avatar} alt="avatar" className="w-full h-full object-cover" />
                              </div>
                              <div>
                                  <p className="text-white font-bold text-sm">{u.name}</p>
                                  <p className="text-[10px] text-zinc-500 font-mono">{u.email}</p>
                              </div>
                          </td>
                          <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider
                                  ${u.role === 'admin' ? 'bg-red-900 text-red-200' : 
                                    u.role.startsWith('production') ? 'bg-orange-900 text-orange-200' : 
                                    'bg-blue-900 text-blue-200'}
                              `}>
                                  {u.role.replace('production_', 'Prod. ').replace('admin', 'Administrador')}
                              </span>
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex gap-1">
                                  {u.permissions?.canDeleteOrders && <div className="w-2 h-2 rounded-full bg-red-500" title="Excluir Pedidos"></div>}
                                  {u.permissions?.canEditFinance && <div className="w-2 h-2 rounded-full bg-green-500" title="Editar Financeiro"></div>}
                                  {u.permissions?.canManageTeam && <div className="w-2 h-2 rounded-full bg-blue-500" title="Gerenciar Equipe"></div>}
                              </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                              {u.id !== user?.id && (
                                  <button onClick={() => { if(confirm("Remover acesso de " + u.name + "?")) deleteUser(u.id) }} className="text-zinc-600 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10 transition-all">
                                      <Trash2 size={18} />
                                  </button>
                              )}
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  );
};
