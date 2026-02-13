
import React, { ReactNode, useState, useEffect } from 'react';
import { LayoutDashboard, Package, Trello, MessageSquare, Image as ImageIcon, LogOut, Menu, X, Settings, Users, Upload, ClipboardList, CreditCard, Sun, Moon, Bell, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useStore } from '../store';

interface LayoutProps { children: ReactNode; currentPage: string; onNavigate: (page: string) => void; }

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { user, logout, updateUserProfile, messages, notifications, theme, toggleTheme, requestNotificationPermission } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editAvatar, setEditAvatar] = useState(user?.avatar || '');
  const [lastMsgCount, setLastMsgCount] = useState(messages.length);
  const [hasNewMsgs, setHasNewMsgs] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    if ("Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
      if (messages.length > lastMsgCount && currentPage !== 'chat') { setHasNewMsgs(true); }
      setLastMsgCount(messages.length);
  }, [messages, currentPage]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = () => setEditAvatar(reader.result as string);
          reader.readAsDataURL(file);
      }
  };

  const handleSaveProfile = async () => { await updateUserProfile(editName, editAvatar); setShowProfileModal(false); };

  const handleRequestNotifs = () => {
      requestNotificationPermission();
      if ("Notification" in window) {
          setNotifPermission(Notification.permission);
      }
  };

  if (!user) return <>{children}</>;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'atendimento', 'design'] },
    { id: 'orders', label: 'Pedidos', icon: Package, roles: ['admin', 'atendimento', 'design'] },
    { id: 'kanban', label: 'Fluxo', icon: Trello, roles: ['admin', 'atendimento', 'design'] },
    { id: 'organization', label: 'Organização', icon: ClipboardList, roles: ['admin', 'atendimento', 'design'] },
    { id: 'chat', label: 'Chat Interno', icon: MessageSquare, roles: ['admin', 'atendimento', 'design'], badge: hasNewMsgs },
    { id: 'media', label: 'Galeria de Mídia', icon: ImageIcon, roles: ['admin', 'atendimento', 'design'] },
    { id: 'finance', label: 'PIX Comprovantes', icon: CreditCard, roles: ['admin', 'atendimento', 'design'] },
    { id: 'admin_users', label: 'Equipe', icon: Users, roles: ['admin'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-zinc-100 overflow-hidden transition-colors duration-300">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white dark:bg-dark-800 z-50 p-4 flex justify-between items-center border-b border-gray-200 dark:border-zinc-700 shadow-sm">
        <h1 className="text-xl font-bold text-brand-600">Informato</h1>
        <div className="flex items-center gap-4">
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative">
                <Bell size={24} className="text-gray-500" />
                {notifications.length > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{notifications.length}</span>}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-700 dark:text-zinc-300">{mobileMenuOpen ? <X /> : <Menu />}</button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-zinc-700 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex justify-between items-center">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-600/30 font-sans">I</div> 
                Informato
            </h1>
            <div className="hidden md:block relative">
                <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors relative">
                    <Bell size={20} className="text-gray-400 dark:text-zinc-500" />
                    {notifications.length > 0 && <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">!</span>}
                </button>
                {showNotifications && (
                    <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-dark-800 border border-gray-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                        <div className="p-4 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900 font-bold text-xs uppercase tracking-widest text-gray-500">Alertas de Prazos</div>
                        <div className="max-h-64 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-6 text-center text-gray-400 text-xs italic">Nenhum alerta crítico no momento.</div>
                            ) : (
                                notifications.map(notif => (
                                    <div key={notif.id} className="p-4 border-b border-gray-100 dark:border-zinc-700/50 hover:bg-gray-50 dark:hover:bg-zinc-700/30 cursor-pointer" onClick={() => { onNavigate('orders'); setShowNotifications(false); }}>
                                        <div className="flex items-start gap-3">
                                            <div className={`mt-1 ${notif.type === 'overdue' ? 'text-red-600' : 'text-orange-500'}`}><AlertTriangle size={16} /></div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-900 dark:text-white mb-1">{notif.message}</p>
                                                <p className="text-[10px] text-gray-400 font-mono uppercase">ID: {notif.orderId.slice(0,6)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
        
        <nav className="px-4 space-y-2 mt-4">
          {filteredMenu.map(item => (
            <button key={item.id} onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); if(item.id === 'chat') setHasNewMsgs(false); }} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-bold text-sm ${currentPage === item.id ? 'bg-brand-600 text-white shadow-xl shadow-brand-600/30 translate-x-1' : 'text-gray-500 dark:text-zinc-500 hover:bg-gray-100 dark:hover:bg-zinc-700/50 hover:text-gray-900 dark:hover:text-white'}`}>
                <div className="flex items-center gap-3"><item.icon size={20} /><span>{item.label}</span></div>
                {item.badge && <div className="w-2.5 h-2.5 bg-brand-500 rounded-full animate-pulse border-2 border-white dark:border-dark-800"></div>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200 dark:border-zinc-700 bg-white dark:bg-dark-800">
          <button onClick={toggleTheme} className="w-full flex items-center justify-between px-4 py-2 mb-4 bg-gray-100 dark:bg-zinc-900 rounded-xl text-gray-600 dark:text-zinc-400 hover:text-brand-600 transition-colors">
              <span className="text-xs font-bold uppercase tracking-wider">{theme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}</span>
              {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <div className="flex items-center space-x-3 mb-4 cursor-pointer group" onClick={() => setShowProfileModal(true)}>
            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-zinc-700 overflow-hidden border border-gray-200 dark:border-transparent group-hover:border-brand-500 transition-all shadow-sm">
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-gray-400 dark:text-zinc-500">{user.name[0]}</div>}
            </div>
            <div className="flex-1 truncate">
                <p className="text-sm font-black text-gray-900 dark:text-white truncate">{user.name}</p>
                <p className="text-[10px] text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-widest">{user.role.replace('admin','Admin').replace('design','Designer')}</p>
            </div>
            <Settings size={16} className="text-gray-400 dark:text-zinc-500 group-hover:rotate-90 transition-transform duration-500" />
          </div>
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-zinc-700/30 rounded-xl text-gray-600 dark:text-zinc-500 hover:bg-red-600 hover:text-white dark:hover:bg-red-600 dark:hover:text-white transition-all font-bold text-sm"><LogOut size={16} /> Sair do Sistema</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden pt-16 md:pt-0">
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white dark:bg-dark-900 p-6 transition-colors duration-300">
              <div className="max-w-7xl mx-auto">{children}</div>
          </main>
      </div>

      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 w-full max-w-sm rounded-3xl border border-gray-200 dark:border-zinc-700 p-8 shadow-2xl animate-fade-in">
             <div className="flex justify-between items-center mb-8"><h3 className="text-2xl font-black text-gray-900 dark:text-white">Configurações</h3><button onClick={() => setShowProfileModal(false)} className="text-gray-500 dark:text-zinc-500 hover:text-red-500 dark:hover:text-white"><X size={24} /></button></div>
             <div className="flex flex-col items-center mb-8">
                <div className="w-28 h-28 rounded-full border-4 border-brand-600/20 overflow-hidden mb-6 relative shadow-2xl">
                    {editAvatar ? <img src={editAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-200 dark:bg-zinc-800" />}
                    <label className="absolute bottom-1 right-1 bg-brand-600 p-2 rounded-full cursor-pointer shadow-lg hover:scale-110 transition-transform"><Upload size={14} className="text-white" /><input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} /></label>
                </div>
             </div>
             <div className="space-y-6">
               <div><label className="block text-[10px] font-black text-gray-500 dark:text-zinc-500 uppercase tracking-widest mb-2">Seu Nome de Exibição</label><input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-gray-100 dark:bg-dark-900 border border-gray-300 dark:border-zinc-700 rounded-xl p-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600" /></div>
               
               <div className="p-4 bg-gray-50 dark:bg-dark-900 rounded-2xl border border-gray-200 dark:border-zinc-700 space-y-3">
                   <h4 className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-2"><Bell size={16}/> Notificações Push</h4>
                   <p className="text-[10px] text-gray-500">Alertas críticos mesmo com o navegador minimizado.</p>
                   <button 
                    onClick={handleRequestNotifs}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${notifPermission === 'granted' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-500' : 'bg-brand-600 text-white shadow-lg'}`}
                   >
                       {notifPermission === 'granted' ? <><ShieldCheck size={14}/> Ativadas</> : 'Ativar Agora'}
                   </button>
               </div>

               <button onClick={handleSaveProfile} className="w-full bg-brand-600 hover:bg-brand-700 text-white py-4 rounded-xl font-black shadow-xl shadow-brand-600/30 transition-all active:scale-95">SALVAR PERFIL</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
