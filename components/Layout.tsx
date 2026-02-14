
import React, { ReactNode, useState, useEffect } from 'react';
import { LayoutDashboard, Package, MessageSquare, Image as ImageIcon, LogOut, Menu, X, Settings, Users, Upload, ClipboardList, CreditCard, Sun, Moon, Bell, AlertTriangle, ShieldCheck, Truck, Palette } from 'lucide-react';
import { useStore } from '../store';
import { AppTheme } from '../types';

interface LayoutProps { children: ReactNode; currentPage: string; onNavigate: (page: string) => void; }

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { user, logout, updateUserProfile, messages, notifications, theme, setTheme, requestNotificationPermission } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editAvatar, setEditAvatar] = useState(user?.avatar || '');
  const [lastMsgCount, setLastMsgCount] = useState(messages.length);
  const [hasNewMsgs, setHasNewMsgs] = useState(false);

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

  if (!user) return <>{children}</>;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'atendimento', 'design'] },
    { id: 'orders', label: 'Pedidos', icon: Package, roles: ['admin', 'atendimento', 'design'] },
    { id: 'comunicacao', label: 'Comunicação (Dudu)', icon: MessageSquare, roles: ['admin', 'atendimento', 'design'] },
    { id: 'sublimacao', label: 'Sublimação (Átila)', icon: Truck, roles: ['admin', 'atendimento', 'design'] },
    { id: 'organization', label: 'Organização', icon: ClipboardList, roles: ['admin', 'atendimento', 'design'] },
    { id: 'chat', label: 'Chat Interno', icon: MessageSquare, roles: ['admin', 'atendimento', 'design'], badge: hasNewMsgs },
    { id: 'media', label: 'Galeria', icon: ImageIcon, roles: ['admin', 'atendimento', 'design'] },
    { id: 'finance', label: 'Financeiro', icon: CreditCard, roles: ['admin', 'atendimento', 'design'] },
    { id: 'admin_users', label: 'Equipe', icon: Users, roles: ['admin'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  const isBrandTheme = theme === 'brand';
  const sidebarClasses = isBrandTheme 
    ? "bg-brand-600 border-r border-brand-700 text-white" 
    : "bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-zinc-100";
  
  const menuItemClasses = (isActive: boolean) => {
    if (isActive) {
        return isBrandTheme 
            ? "bg-white/20 text-white shadow-lg" 
            : "bg-brand-600 text-white shadow-xl shadow-brand-600/30 translate-x-1";
    }
    return isBrandTheme 
        ? "text-white/70 hover:bg-white/10 hover:text-white" 
        : "text-gray-500 dark:text-zinc-500 hover:bg-gray-100 dark:hover:bg-zinc-700/50 hover:text-gray-900 dark:hover:text-white";
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'dark' : ''}`}>
      {/* Mobile Header */}
      <div className={`md:hidden fixed top-0 w-full z-50 p-4 flex justify-between items-center border-b shadow-sm ${isBrandTheme ? 'bg-brand-600 border-brand-700 text-white' : 'bg-white dark:bg-dark-800 border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-white'}`}>
        <h1 className="text-xl font-bold">Informato</h1>
        <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-0 ${sidebarClasses} ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex justify-between items-center">
            <h1 className={`text-2xl font-black flex items-center gap-2 ${isBrandTheme ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-sans ${isBrandTheme ? 'bg-white text-brand-600' : 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'}`}>I</div> 
                Informato
            </h1>
        </div>
        
        <nav className="px-4 space-y-2 mt-4">
          {filteredMenu.map(item => (
            <button key={item.id} onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); if(item.id === 'chat') setHasNewMsgs(false); }} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-bold text-sm ${menuItemClasses(currentPage === item.id)}`}>
                <div className="flex items-center gap-3"><item.icon size={20} /><span>{item.label}</span></div>
                {item.badge && <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse border border-white"></div>}
            </button>
          ))}
        </nav>

        <div className={`absolute bottom-0 w-full p-4 border-t ${isBrandTheme ? 'border-brand-700' : 'border-gray-200 dark:border-zinc-700'}`}>
          <div className="flex gap-2 mb-4 bg-black/10 p-1 rounded-xl">
             <button onClick={() => setTheme('light')} className={`flex-1 p-2 rounded-lg transition-all ${theme === 'light' ? 'bg-white text-brand-600 shadow-sm' : 'text-white/50'}`}><Sun size={14} className="mx-auto" /></button>
             <button onClick={() => setTheme('brand')} className={`flex-1 p-2 rounded-lg transition-all ${theme === 'brand' ? 'bg-white text-brand-600 shadow-sm' : 'text-white/50'}`}><Palette size={14} className="mx-auto" /></button>
             <button onClick={() => setTheme('dark')} className={`flex-1 p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-white text-brand-600 shadow-sm' : 'text-white/50'}`}><Moon size={14} className="mx-auto" /></button>
          </div>

          <div className="flex items-center space-x-3 mb-4 cursor-pointer group" onClick={() => setShowProfileModal(true)}>
            <div className={`w-10 h-10 rounded-full overflow-hidden border ${isBrandTheme ? 'border-white/20' : 'border-gray-200 dark:border-transparent'} shadow-sm`}>
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-gray-400 bg-gray-100">{user.name[0]}</div>}
            </div>
            <div className="flex-1 truncate">
                <p className={`text-sm font-black truncate ${isBrandTheme ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{user.name}</p>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${isBrandTheme ? 'text-white/60' : 'text-gray-500'}`}>{user.role}</p>
            </div>
            <Settings size={16} className={isBrandTheme ? 'text-white/40' : 'text-gray-400'} />
          </div>
          <button onClick={logout} className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl transition-all font-bold text-sm ${isBrandTheme ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-gray-100 dark:bg-zinc-700/30 text-gray-600 dark:text-zinc-500 hover:bg-red-600 hover:text-white'}`}><LogOut size={16} /> Sair</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden pt-16 md:pt-0">
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white dark:bg-dark-900 p-6 transition-colors duration-300">
              <div className="max-w-7xl mx-auto">{children}</div>
          </main>
      </div>

      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 w-full max-w-sm rounded-3xl p-8 border border-gray-200 dark:border-zinc-700 shadow-2xl animate-fade-in">
             <div className="flex justify-between items-center mb-8"><h3 className="text-2xl font-black text-gray-900 dark:text-white">Perfil</h3><button onClick={() => setShowProfileModal(false)}><X size={24} /></button></div>
             <div className="flex flex-col items-center mb-8">
                <div className="w-28 h-28 rounded-full border-4 border-brand-600/20 overflow-hidden mb-6 relative">
                    {editAvatar ? <img src={editAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-200" />}
                    <label className="absolute bottom-1 right-1 bg-brand-600 p-2 rounded-full cursor-pointer shadow-lg"><Upload size={14} className="text-white" /><input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} /></label>
                </div>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-gray-100 dark:bg-dark-900 border border-gray-300 dark:border-zinc-700 rounded-xl p-3 text-center font-bold" />
             </div>
             <button onClick={handleSaveProfile} className="w-full bg-brand-600 hover:bg-brand-700 text-white py-4 rounded-xl font-black">SALVAR</button>
          </div>
        </div>
      )}
    </div>
  );
};
