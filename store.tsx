
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, User, ChatMessage, OrderStatus, DashboardStats, Role, Note, AppTheme, Task, Receipt, Attachment } from './types';
import { supabase } from './lib/supabase';

interface AppContextType {
  user: User | null;
  usersList: User[];
  orders: Order[];
  messages: ChatMessage[];
  tasks: Task[];
  notes: Note[];
  receipts: Receipt[];
  notifications: any[]; // Placeholder for compatibility with Layout.tsx
  theme: AppTheme;
  isLoading: boolean;
  setTheme: (theme: AppTheme) => void;
  login: (email: string) => Promise<string | null>;
  logout: () => void;
  createUser: (newUser: User) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  updateUserProfile: (name: string, avatar: string) => Promise<void>;
  addOrder: (order: Order) => Promise<void>;
  editOrder: (order: Order) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  toggleUrgency: (orderId: string) => Promise<void>;
  addMessage: (msg: ChatMessage) => Promise<void>;
  addTask: (text: string, priority?: 'low' | 'medium' | 'high') => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  saveNote: (note: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  addReceipt: (receipt: Receipt) => Promise<void>;
  deleteReceipt: (id: string) => Promise<void>;
  addAttachment: (orderId: string, file: File, type: 'image' | 'document' | 'art', senderName: string) => Promise<void>;
  removeAttachment: (orderId: string, attachmentId: string) => Promise<void>;
  requestNotificationPermission: () => void; // Placeholder
  getStats: () => DashboardStats;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const getBrazilTime = () => {
    return new Date(new Date().toLocaleString("en-US", {timeZone: "America/Sao_Paulo"}));
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setThemeState] = useState<AppTheme>((localStorage.getItem('informato_theme') as any) || 'dark');
  
  const setTheme = (t: AppTheme) => {
    setThemeState(t);
    localStorage.setItem('informato_theme', t);
    document.documentElement.classList.toggle('dark', t === 'dark');
  };

  useEffect(() => {
    const initApp = async () => {
        setIsLoading(true);
        const storedUser = localStorage.getItem('informato_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                await fetchData(parsedUser.id);
            } catch (e) {
                localStorage.removeItem('informato_user');
            }
        }
        setIsLoading(false);
    };
    initApp();
  }, []);

  const fetchData = async (userId: string) => {
      try {
          const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
          if (o) setOrders(o.map(mapDbOrderToApp));
          
          const { data: m } = await supabase.from('messages').select('*').order('timestamp', { ascending: true });
          if (m) setMessages(m.map(mapDbMsgToApp));
          
          const { data: u } = await supabase.from('users').select('*');
          if (u) setUsersList(u);
          
          const { data: t } = await supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: true });
          if (t) setTasks(t.map(task => ({ id: task.id, userId: task.user_id, text: task.text, done: task.done, priority: (task as any).priority || 'medium' })));
          
          const { data: n } = await supabase.from('notes').select('*').eq('user_id', userId);
          if (n) setNotes(n.map(note => ({ id: note.user_id, userId: note.user_id, title: (note as any).title || 'Nota', content: note.content, date: (note as any).date || new Date().toISOString().split('T')[0] })));

          const { data: r } = await supabase.from('receipts').select('*').order('created_at', { ascending: false });
          if (r) setReceipts(r.map(rec => ({
              id: rec.id,
              url: rec.url,
              fileName: rec.file_name,
              createdAt: rec.created_at,
              month: rec.month,
              day: rec.day,
              uploaderName: rec.uploader_name,
              orderId: rec.order_id
          })));
      } catch (err) {
          console.error("Erro ao buscar dados do Supabase:", err);
      }
  };

  useEffect(() => {
    if (!user) return;
    const channels = supabase.channel('realtime_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchData(user.id))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => fetchData(user.id))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => fetchData(user.id))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'receipts' }, () => fetchData(user.id))
      .subscribe();
    return () => { supabase.removeChannel(channels); };
  }, [user]);

  const mapDbOrderToApp = (db: any): Order => ({
    id: db.id, clientName: db.client_name, clientPhone: db.client_phone, description: db.description,
    items: db.items || [], blingLink: db.bling_link, status: db.status, createdAt: db.created_at,
    deadline: db.deadline, deadlineTime: db.deadline_time, isUrgent: db.is_urgent,
    attachments: db.attachments || [], history: db.history || [], chatId: db.chat_id,
    responsibleId: db.responsible_id, responsibleName: db.responsible_name, targetProducer: db.target_producer
  });

  const mapAppOrderToDb = (o: Order) => ({
    id: o.id, client_name: o.clientName, client_phone: o.clientPhone, description: o.description,
    items: o.items, bling_link: o.blingLink, status: o.status, created_at: o.createdAt,
    deadline: o.deadline, deadline_time: o.deadlineTime, is_urgent: o.isUrgent,
    attachments: o.attachments, history: o.history, chat_id: o.chatId,
    responsible_id: o.responsibleId, responsible_name: o.responsibleName, target_producer: o.targetProducer
  });

  const mapDbMsgToApp = (m: any): ChatMessage => ({
    id: m.id, chatId: m.chat_id, userId: m.user_id, userName: m.user_name, content: m.content, timestamp: m.timestamp, attachment: m.attachment
  });

  const login = async (email: string) => {
    try {
        const { data, error } = await supabase.from('users').select('*').eq('email', email.trim()).maybeSingle();
        
        if (error) {
            console.error("Erro de conexão Supabase:", error);
            return "Erro de conexão com o banco de dados. Verifique suas chaves API.";
        }

        if (!data) return "Usuário não encontrado. Verifique se o email está correto.";

        const loggedUser: User = { 
            id: data.id, 
            name: data.name, 
            email: data.email, 
            role: data.role as Role, 
            avatar: data.avatar, 
            permissions: data.permissions 
        };
        
        setUser(loggedUser);
        localStorage.setItem('informato_user', JSON.stringify(loggedUser));
        localStorage.setItem('last_email', email);
        await fetchData(loggedUser.id);
        return null;
    } catch (err) {
        console.error("Erro fatal no login:", err);
        return "Erro inesperado ao tentar logar.";
    }
  };

  const logout = () => { setUser(null); localStorage.removeItem('informato_user'); };

  const createUser = async (newUser: User) => {
      await supabase.from('users').insert([{
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          avatar: newUser.avatar,
          permissions: newUser.permissions
      }]);
      if (user) await fetchData(user.id);
  };

  const deleteUser = async (id: string) => {
      await supabase.from('users').delete().eq('id', id);
      if (user) await fetchData(user.id);
  };

  const updateUserProfile = async (name: string, avatar: string) => {
      if (!user) return;
      await supabase.from('users').update({ name, avatar }).eq('id', user.id);
      setUser({ ...user, name, avatar });
  };

  const addOrder = async (order: Order) => {
    const newOrder: Order = { ...order, responsibleId: user?.id, responsibleName: user?.name, status: order.status || 'waiting_production' };
    await supabase.from('orders').insert([mapAppOrderToDb(newOrder)]);
  };

  const editOrder = async (order: Order) => {
    await supabase.from('orders').update(mapAppOrderToDb(order)).eq('id', order.id);
  };

  const deleteOrder = async (id: string) => { await supabase.from('orders').delete().eq('id', id); };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    const current = orders.find(o => o.id === orderId);
    if (!current) return;
    const history = [...(current.history || []), { id: Date.now().toString(), action: `Status: ${status} ${note ? '('+note+')' : ''}`, userId: user?.id || 'sys', userName: user?.name || 'Sistema', timestamp: getBrazilTime().toISOString() }];
    await supabase.from('orders').update({ status, history }).eq('id', orderId);
  };

  const toggleUrgency = async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;
      await supabase.from('orders').update({ is_urgent: !order.isUrgent }).eq('id', orderId);
  };

  const addMessage = async (msg: ChatMessage) => {
    await supabase.from('messages').insert([{ id: msg.id, chat_id: msg.chatId, user_id: msg.userId, user_name: msg.userName, content: msg.content, timestamp: msg.timestamp, attachment: msg.attachment }]);
  };

  const addTask = async (text: string, priority: 'low' | 'medium' | 'high' = 'medium') => {
    if (!user) return;
    await supabase.from('tasks').insert([{ id: Date.now().toString(), user_id: user.id, text, done: false, priority }]);
    await fetchData(user.id);
  };

  const toggleTask = async (id: string) => {
    if (!user) return;
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    await supabase.from('tasks').update({ done: !task.done }).eq('id', id);
    await fetchData(user.id);
  };

  const deleteTask = async (id: string) => {
    if (!user) return;
    await supabase.from('tasks').delete().eq('id', id);
    await fetchData(user.id);
  };

  const saveNote = async (note: Partial<Note>) => {
    if (!user) return;
    await supabase.from('notes').upsert({ user_id: user.id, content: note.content, updated_at: getBrazilTime().toISOString(), title: note.title, date: note.date });
    await fetchData(user.id);
  };

  const deleteNote = async (id: string) => {
      if (!user) return;
      await supabase.from('notes').delete().eq('user_id', user.id); // In this simplified setup, one note per user/entry
      await fetchData(user.id);
  };

  const addReceipt = async (receipt: Receipt) => {
      await supabase.from('receipts').insert([{
          id: receipt.id,
          url: receipt.url,
          file_name: receipt.fileName,
          month: receipt.month,
          day: receipt.day,
          uploader_name: receipt.uploaderName,
          order_id: receipt.orderId
      }]);
      if (user) await fetchData(user.id);
  };

  const deleteReceipt = async (id: string) => {
      await supabase.from('receipts').delete().eq('id', id);
      if (user) await fetchData(user.id);
  };

  const addAttachment = async (orderId: string, file: File, type: 'image' | 'document' | 'art', senderName: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
          const base64 = e.target?.result as string;
          const newAttachment: Attachment = {
              id: Date.now().toString(),
              name: file.name,
              url: base64,
              type,
              createdAt: getBrazilTime().toISOString(),
              senderName
          };
          const updatedAttachments = [...(order.attachments || []), newAttachment];
          await supabase.from('orders').update({ attachments: updatedAttachments }).eq('id', orderId);
          if (user) fetchData(user.id);
      };
      reader.readAsDataURL(file);
  };

  const removeAttachment = async (orderId: string, attachmentId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;
      const updatedAttachments = order.attachments.filter(a => a.id !== attachmentId);
      await supabase.from('orders').update({ attachments: updatedAttachments }).eq('id', orderId);
      if (user) fetchData(user.id);
  };

  const requestNotificationPermission = () => {
      console.log("Notification permission requested");
  };

  const getStats = (): DashboardStats => {
    const stats: Record<string, number> = { art_creation: 0, waiting_payment: 0, waiting_production: 0, production: 0, ready: 0, pending: 0 };
    orders.forEach(o => { if (stats[o.status] !== undefined) stats[o.status]++; });
    return { totalOrders: orders.length, ordersByStatus: stats, ordersThisMonth: orders.filter(o => new Date(o.createdAt).getMonth() === getBrazilTime().getMonth()).length };
  };

  return (
    <AppContext.Provider value={{ 
        user, usersList, orders, messages, tasks, notes, receipts, theme, setTheme, isLoading,
        notifications: [], // Placeholder
        login, logout, createUser, deleteUser, updateUserProfile, 
        addOrder, editOrder, deleteOrder, updateOrderStatus, toggleUrgency, addMessage, 
        addTask, toggleTask, deleteTask, saveNote, deleteNote, addReceipt, deleteReceipt,
        addAttachment, removeAttachment, requestNotificationPermission, getStats
    }}>
      {children}
    </AppContext.Provider>
  );
};
export const useStore = () => { const context = useContext(AppContext); if (!context) throw new Error("useStore must be used within AppProvider"); return context; };
