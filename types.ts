
export type Role = 'admin' | 'atendimento' | 'design' | 'production_atila' | 'production_dudu';

export type OrderStatus = 'art_creation' | 'waiting_payment' | 'production' | 'ready' | 'pending';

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

export interface Notification {
  id: string;
  orderId: string;
  clientName: string;
  type: 'approaching' | 'overdue';
  message: string;
  timestamp: string;
}

export interface Receipt {
  id: string;
  url: string; // Base64
  fileName: string;
  createdAt: string;
  month: string; // YYYY-MM
  day: string; // YYYY-MM-DD
  uploaderName: string;
  orderId?: string; 
}

export interface Task {
  id: string;
  userId: string;
  text: string;
  done: boolean;
  createdAt?: string;
}

export interface Note {
  userId: string;
  content: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  ordersThisMonth: number;
}
