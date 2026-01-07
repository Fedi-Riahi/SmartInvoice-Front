import axios from 'axios';
import {
  Invoice,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  InvoiceSummary,
  Payment,
  ApiResponse
} from '../types';

const API_BASE_URL = 'http://localhost:5002/api/invoice';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const invoiceApi = {
  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // Invoice CRUD
  createInvoice: async (data: CreateInvoiceRequest): Promise<Invoice> => {
    const response = await api.post<ApiResponse<Invoice>>('', data);
    return response.data.data;
  },

  getInvoice: async (id: string): Promise<Invoice> => {
    const response = await api.get<ApiResponse<Invoice>>(`/${id}`);
    return response.data.data;
  },

  getInvoices: async (
    page: number = 1,
    pageSize: number = 20,
    status?: string
  ): Promise<Invoice[]> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());
    if (status) params.append('status', status);

    const response = await api.get<ApiResponse<Invoice[]>>(`?${params}`);
    return response.data.data;
  },

  updateInvoice: async (id: string, data: UpdateInvoiceRequest): Promise<Invoice> => {
    const response = await api.put<ApiResponse<Invoice>>(`/${id}`, data);
    return response.data.data;
  },

  deleteInvoice: async (id: string): Promise<boolean> => {
    const response = await api.delete<ApiResponse<void>>(`/${id}`);
    return response.data.success;
  },

  // Invoice actions
  sendInvoice: async (id: string): Promise<Invoice> => {
    const response = await api.post<ApiResponse<Invoice>>(`/${id}/send`);
    return response.data.data;
  },

  cancelInvoice: async (id: string, reason: string): Promise<Invoice> => {
    const response = await api.post<ApiResponse<Invoice>>(`/${id}/cancel`, { reason });
    return response.data.data;
  },

  // Payments
  addPayment: async (invoiceId: string, data: {
    paymentMethod: string;
    amount: number;
    transactionId?: string;
    notes?: string;
  }): Promise<Payment> => {
    const response = await api.post<ApiResponse<Payment>>(`/${invoiceId}/payments`, data);
    return response.data.data;
  },

  getInvoicePayments: async (invoiceId: string): Promise<Payment[]> => {
    const response = await api.get<ApiResponse<Payment[]>>(`/${invoiceId}/payments`);
    return response.data.data;
  },

  // Customer invoices
  getCustomerInvoices: async (customerId: string): Promise<Invoice[]> => {
    const response = await api.get<ApiResponse<Invoice[]>>(`/customer/${customerId}`);
    return response.data.data;
  },

  // Summary
  getSummary: async (startDate?: string, endDate?: string): Promise<InvoiceSummary> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const response = await api.get<ApiResponse<InvoiceSummary>>(`/summary?${params}`);
    return response.data.data;
  },

  // PDF generation
  generatePdf: async (id: string): Promise<Blob> => {
    const response = await api.get(`/${id}/pdf`, { responseType: 'blob' });
    return response.data;
  },
};
