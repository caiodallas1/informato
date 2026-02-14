
export type Role = 'admin' | 'atendimento' | 'design' | 'production_atila' | 'production_dudu';

export type OrderStatus = 'art_creation' | 'waiting_payment' | 'waiting_production' | 'production' | 'ready' | 'pending';

export type AppTheme = 'dark' | 'light' | 'brand';

export interface UserPermissions {
  canDeleteOrders: boolean;
  canEditFinance: boolean;
  canManageTeam: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt?: string;
  permissions?: UserPermissions;
}

export interface ProductItem {
  id: string;
  name: string;
  quantity: number;
}

export interface Attachment {
  id: string;
  name: string;
  url: string; // Base64
  type: 'image' | 'document' | 'art';
  createdAt: string;
  senderName?: string;
}

export interface OrderHistory {
  id: string;
  action: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  description: string;
  items: ProductItem[];
  blingLink?: string; 
  status: OrderStatus;
  createdAt: string;
  deadline: string;
  deadlineTime?: string; // Novo: Horário do prazo
  isUrgent?: boolean;    // Novo: Flag de urgência
  attachments: Attachment[];
  history: OrderHistory[];
  chatId: string;
  referenceAttachment?: Attachment;
  responsibleId?: string;
  responsibleName?: string;
  targetProducer?: 'atila' | 'dudu' | '';
}

export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
  attachment?: Attachment;
  isSystem?: boolean;
}

export interface Task {
  id: string;
  userId: string;
  text: string;
  done: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  updatedAt?: string;
}

export interface DashboardStats {
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  ordersThisMonth: number;
}

// Fixed: Added Receipt interface to define the structure of financial proof of payment
export interface Receipt {
  id: string;
  url: string;
  fileName: string;
  createdAt: string;
  month: string;
  day: string;
  uploaderName: string;
  orderId?: string;
}
