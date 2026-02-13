
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, User, ChatMessage, OrderStatus, DashboardStats, Role, Receipt, Notification as AppNotification, Task } from './types';
import { supabase } from './lib/supabase';

interface AppContextType {
  user: User | null;
  usersList: User[];
  orders: Order[];
  messages: ChatMessage[];
  receipts: Receipt[];
  notifications: AppNotification[];
  tasks: Task[];
  notes: string;
  theme: 'dark' | 'light';
  isLoading: boolean;
  toggleTheme: () => void;
  login: (email: string) => Promise<string | null>;
  logout: () => void;
  createUser: (newUser: User) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  updateUserProfile: (name: string, avatar: string) => Promise<void>;
  addOrder: (order: Order) => Promise<void>;
  editOrder: (order: Order) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  addAttachment: (orderId: string, file: File | string, type: 'image' | 'document' | 'art', senderName: string, fileName?: string) => Promise<void>;
  removeAttachment: (orderId: string, attachmentId: string) => Promise<void>;
  addMessage: (msg: ChatMessage) => Promise<void>;
  addReceipt: (receipt: Receipt) => Promise<void>;
  deleteReceipt: (id: string) => Promise<void>;
  addTask: (text: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  saveNote: (content: string) => Promise<void>;
  getStats: () => DashboardStats;
  clearNotifications: () => void;
  requestNotificationPermission: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>((localStorage.getItem('informato_theme') as any) || 'dark');
  
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('informato_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    const initApp = async () => {
        const storedUser = localStorage.getItem('informato_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                await fetchData(parsedUser.id);
            } catch (e) {
                console.error("Erro ao carregar usuário salvo", e);
                localStorage.removeItem('informato_user');
            }
        }
        setIsLoading(false);
    };
    initApp();
  }, []);

  const fetchData = async (userId?: string) => {
      const targetId = userId || user?.id;
      if (!targetId) return;

      try {
        await Promise.all([
            fetchOrders(),
            fetchMessages(),
            fetchUsers(),
            fetchReceipts(),
            fetchTasks(targetId),
            fetchNote(targetId)
        ]);
      } catch (err) {
          console.error("Erro ao buscar dados do Supabase:", err);
      }
  };

  const requestNotificationPermission = () => {
    if (!("Notification" in window)) return;
    Notification.requestPermission();
  };

  useEffect(() => {
    if (orders.length > 0) checkDeadlines();
  }, [orders]);

  const checkDeadlines = () => {
    const newNotifications: AppNotification[] = [];
    const now = new Date();
    orders.forEach(order => {
      if (order.status === 'ready' || !order.deadline) return;
      const deadline = new Date(order.deadline);
      const diffMs = deadline.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      if (diffHours < 0) {
        newNotifications.push({ id: `overdue-${order.id}`, orderId: order.id, clientName: order.clientName, type: 'overdue', message: `O prazo do pedido de ${order.clientName} expirou!`, timestamp: now.toISOString() });
      } else if (diffHours <= 24) {
        newNotifications.push({ id: `approaching-${order.id}`, orderId: order.id, clientName: order.clientName, type: 'approaching', message: `O pedido de ${order.clientName} vence em menos de 24 horas.`, timestamp: now.toISOString() });
      }
    });
    setNotifications(newNotifications);
  };

  const clearNotifications = () => setNotifications([]);

  useEffect(() => {
    if (!user) return;
    const ordersSub = supabase.channel('public:orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchOrders).subscribe();
    const msgsSub = supabase.channel('public:messages').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, fetchMessages).subscribe();
    return () => {
      supabase.removeChannel(ordersSub);
      supabase.removeChannel(msgsSub);
    };
  }, [user]);

  const fetchOrders = async () => {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (data) setOrders(data.map(mapDbOrderToApp));
  };

  const fetchMessages = async () => {
    const { data } = await supabase.from('messages').select('*').order('timestamp', { ascending: true });
    if (data) setMessages(data.map((m: any) => ({ id: m.id, chatId: m.chat_id, userId: m.user_id, userName: m.user_name, content: m.content, timestamp: m.timestamp, attachment: m.attachment, isSystem: m.user_id === 'sys' })));
  };

  const fetchUsers = async () => {
      const { data } = await supabase.from('users').select('*');
      if (data) setUsersList(data);
  };

  const fetchReceipts = async () => {
      const { data } = await supabase.from('receipts').select('*').order('created_at', { ascending: false });
      if (data) setReceipts(data.map(mapDbReceiptToApp));
  };

  const fetchTasks = async (uid: string) => {
    const { data } = await supabase.from('tasks').select('*').eq('user_id', uid).order('created_at', { ascending: true });
    if (data) setTasks(data.map(t => ({ id: t.id, userId: t.user_id, text: t.text, done: t.done })));
  };

  const fetchNote = async (uid: string) => {
    const { data } = await supabase.from('notes').select('*').eq('user_id', uid).single();
    if (data) setNotes(data.content || '');
  };

  const mapDbOrderToApp = (dbOrder: any): Order => ({
    id: dbOrder.id, clientName: dbOrder.client_name, clientPhone: dbOrder.client_phone, description: dbOrder.description, items: dbOrder.items || [], blingLink: dbOrder.bling_link, status: dbOrder.status, createdAt: dbOrder.created_at, deadline: dbOrder.deadline, attachments: dbOrder.attachments || [], history: dbOrder.history || [], chatId: dbOrder.chat_id, referenceAttachment: dbOrder.reference_attachment, responsibleId: dbOrder.responsible_id, responsibleName: dbOrder.responsible_name, targetProducer: dbOrder.target_producer
  });

  const mapAppOrderToDb = (order: Order) => ({
    id: order.id, client_name: order.clientName, client_phone: order.clientPhone, description: order.description, items: order.items, bling_link: order.blingLink, status: order.status, created_at: order.createdAt, deadline: order.deadline, attachments: order.attachments, history: order.history, chat_id: order.chatId, reference_attachment: order.referenceAttachment, responsible_id: order.responsibleId, responsible_name: order.responsibleName, target_producer: order.targetProducer
  });

  const mapDbReceiptToApp = (dbReceipt: any): Receipt => ({ id: dbReceipt.id, url: dbReceipt.url, fileName: dbReceipt.file_name, createdAt: dbReceipt.created_at, month: dbReceipt.month, day: dbReceipt.day, uploaderName: dbReceipt.uploader_name, orderId: dbReceipt.order_id });

  const mapAppReceiptToDb = (receipt: Receipt) => ({ id: receipt.id, url: receipt.url, file_name: receipt.fileName, created_at: receipt.createdAt, month: receipt.month, day: receipt.day, uploader_name: receipt.uploaderName, order_id: receipt.orderId });

  const login = async (email: string): Promise<string | null> => {
    setIsLoading(true);
    try {
        const { data, error } = await supabase.from('users').select('*').eq('email', email).single();
        if (error || !data) return "Usuário não encontrado.";
        const loggedUser: User = { 
            id: data.id, name: data.name, email: data.email, role: data.role as Role, avatar: data.avatar,
            permissions: data.permissions || { canDeleteOrders: data.role === 'admin', canEditFinance: data.role === 'admin', canManageTeam: data.role === 'admin' }
        };
        setUser(loggedUser);
        localStorage.setItem('informato_user', JSON.stringify(loggedUser));
        localStorage.setItem('last_email', email);
        await fetchData(loggedUser.id);
        return null;
    } catch (e) {
        return "Erro de conexão com o servidor.";
    } finally {
        setIsLoading(false);
    }
  };

  const logout = () => { setUser(null); setOrders([]); setMessages([]); setReceipts([]); setNotifications([]); localStorage.removeItem('informato_user'); };

  const createUser = async (newUser: User) => {
    await supabase.from('users').insert([{ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar, created_at: new Date().toISOString(), permissions: newUser.permissions }]);
    fetchUsers();
  };

  const deleteUser = async (userId: string) => { await supabase.from('users').delete().eq('id', userId); fetchUsers(); };

  const updateUserProfile = async (name: string, avatar: string) => {
    if (!user) return;
    const updatedUser = { ...user, name, avatar };
    setUser(updatedUser);
    localStorage.setItem('informato_user', JSON.stringify(updatedUser));
    await supabase.from('users').update({ name, avatar }).eq('id', user.id);
  };

  const addOrder = async (order: Order) => {
    await supabase.from('orders').insert([mapAppOrderToDb(order)]);
    fetchOrders();
  };

  const editOrder = async (order: Order) => {
    await supabase.from('orders').update(mapAppOrderToDb(order)).eq('id', order.id);
    fetchOrders();
  };

  const deleteOrder = async (id: string) => {
      await supabase.from('orders').delete().eq('id', id);
      fetchOrders();
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    const currentOrder = orders.find(o => o.id === orderId);
    if (!currentOrder) return;
    const newHistory = [...currentOrder.history, { id: Date.now().toString(), action: `Status: ${status}${note ? ' ('+note+')' : ''}`, userId: user?.id || 'sys', userName: user?.name || 'Sistema', timestamp: new Date().toISOString() }];
    await supabase.from('orders').update({ status, history: newHistory }).eq('id', orderId);
    fetchOrders();
  };

  const addAttachment = async (orderId: string, file: File | string, type: 'image' | 'document' | 'art', senderName: string, fileName?: string) => {
      const currentOrder = orders.find(o => o.id === orderId);
      if (!currentOrder) return;
      const processBase64 = async (base64: string, name: string) => {
        const newAttachment = { id: Date.now().toString(), name, url: base64, type, createdAt: new Date().toISOString(), senderName };
        const updatedAttachments = [...(currentOrder.attachments || []), newAttachment];
        await supabase.from('orders').update({ attachments: updatedAttachments }).eq('id', orderId);
        fetchOrders();
      };
      if (typeof file === 'string') {
          await processBase64(file, fileName || 'file.png');
      } else {
          const reader = new FileReader();
          reader.onload = async () => processBase64(reader.result as string, file.name);
          reader.readAsDataURL(file);
      }
  };

  const removeAttachment = async (orderId: string, attachmentId: string) => {
      const currentOrder = orders.find(o => o.id === orderId);
      if (!currentOrder) return;
      const updatedAttachments = currentOrder.attachments.filter(a => a.id !== attachmentId);
      await supabase.from('orders').update({ attachments: updatedAttachments }).eq('id', orderId);
      fetchOrders();
  };

  const addMessage = async (msg: ChatMessage) => {
    await supabase.from('messages').insert([{ id: msg.id, chat_id: msg.chatId, user_id: msg.userId, user_name: msg.userName, content: msg.content, timestamp: msg.timestamp, attachment: msg.attachment }]);
    fetchMessages();
  };

  const addReceipt = async (receipt: Receipt) => {
      await supabase.from('receipts').insert([mapAppReceiptToDb(receipt)]);
      fetchReceipts();
  };

  const deleteReceipt = async (id: string) => {
      await supabase.from('receipts').delete().eq('id', id);
      fetchReceipts();
  };

  const addTask = async (text: string) => {
    if (!user) return;
    await supabase.from('tasks').insert([{ id: Date.now().toString(), user_id: user.id, text, done: false }]);
    fetchTasks(user.id);
  };

  const toggleTask = async (id: string) => {
    if (!user) return;
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    await supabase.from('tasks').update({ done: !task.done }).eq('id', id);
    fetchTasks(user.id);
  };

  const deleteTask = async (id: string) => {
    if (!user) return;
    await supabase.from('tasks').delete().eq('id', id);
    fetchTasks(user.id);
  };

  const saveNote = async (content: string) => {
    if (!user) return;
    setNotes(content);
    await supabase.from('notes').upsert({ user_id: user.id, content, updated_at: new Date().toISOString() });
  };

  const getStats = (): DashboardStats => {
    const ordersByStatus: Record<string, number> = { art_creation: 0, waiting_payment: 0, production: 0, ready: 0, pending: 0 };
    orders.forEach(o => { if (ordersByStatus[o.status] !== undefined) ordersByStatus[o.status]++; });
    return { totalOrders: orders.length, ordersByStatus, ordersThisMonth: orders.filter(o => new Date(o.createdAt).getMonth() === new Date().getMonth()).length };
  };

  return (
    <AppContext.Provider value={{ 
        user, usersList, orders, messages, receipts, notifications, tasks, notes, theme, toggleTheme, isLoading,
        login, logout, createUser, deleteUser, updateUserProfile, addOrder, editOrder, deleteOrder, 
        updateOrderStatus, addAttachment, removeAttachment, addMessage, addReceipt, deleteReceipt,
        addTask, toggleTask, deleteTask, saveNote,
        getStats, clearNotifications, requestNotificationPermission
    }}>
      {children}
    </AppContext.Provider>
  );
};
export const useStore = () => { const context = useContext(AppContext); if (!context) throw new Error("useStore must be used within AppProvider"); return context; };
