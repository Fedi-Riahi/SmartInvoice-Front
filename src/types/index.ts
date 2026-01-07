export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
  subTotal: number;
  taxAmount: number;
  totalAmount: number;
  balance: number;
  status: InvoiceStatus;
  isOverdue: boolean;
  isFullyPaid: boolean;
  items: InvoiceItem[];
  payments: Payment[];
  createdAt: string;
  updatedAt?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unitType: string;
  discountPercentage: number;
  subTotal: number;
  discountAmount: number;
  total: number;
}

export interface Payment {
  id: string;
  paymentMethod: string;
  transactionId?: string;
  amount: number;
  paymentDate: string;
  notes?: string;
  status: PaymentStatus;
}

export interface CreateInvoiceRequest {
  customerId: string;
  customerName: string;
  customerEmail: string;
  dueDate: string;
  notes?: string;
  taxRate: number;
  items: CreateInvoiceItem[];
}

export interface CreateInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  unitType?: string;
  discountPercentage?: number;
}

export interface UpdateInvoiceRequest {
  notes?: string;
  dueDate?: string;
  status?: InvoiceStatus;
  items?: CreateInvoiceItem[];
  taxRate?: number;
}

export interface InvoiceSummary {
  totalInvoices: number;
  totalRevenue: number;
  outstandingAmount: number;
  overdueInvoices: number;
  statusCount: Record<string, number>;
  monthlyRevenue: Record<string, number>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export type InvoiceStatus =
  | 'Draft'
  | 'Sent'
  | 'Paid'
  | 'Overdue'
  | 'Cancelled'
  | 'PartiallyPaid';

export type PaymentStatus =
  | 'Pending'
  | 'Completed'
  | 'Failed'
  | 'Refunded';
