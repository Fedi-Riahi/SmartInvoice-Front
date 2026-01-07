import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { invoiceApi } from '../api/invoiceApi';
import { Invoice } from '../types';
import { format } from 'date-fns';
import {
  FiDownload,
  FiSend,
  FiDollarSign,
  FiCalendar,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const InvoiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    paymentMethod: 'Bank Transfer',
    amount: 0,
    transactionId: '',
    notes: '',
  });

  const loadInvoice = useCallback(async () => {
    if (!id) return;

    try {
      const data = await invoiceApi.getInvoice(id);
      setInvoice(data);
      setPaymentData(prev => ({ ...prev, amount: data.balance }));
    } catch (error) {
      toast.error('Failed to load invoice');
      navigate('/invoices');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (id) {
      loadInvoice();
    }
  }, [id, loadInvoice]);

  const handleSendInvoice = async () => {
    if (!id) return;

    try {
      await invoiceApi.sendInvoice(id);
      toast.success('Invoice sent successfully');
      loadInvoice();
    } catch (error) {
      toast.error('Failed to send invoice');
    }
  };

  const handleCancelInvoice = async () => {
    if (!id) return;

    const reason = window.prompt('Please enter cancellation reason:');
    if (reason) {
      try {
        await invoiceApi.cancelInvoice(id, reason);
        toast.success('Invoice cancelled successfully');
        loadInvoice();
      } catch (error) {
        toast.error('Failed to cancel invoice');
      }
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      await invoiceApi.addPayment(id, paymentData);
      toast.success('Payment added successfully');
      setShowPaymentForm(false);
      loadInvoice();
    } catch (error) {
      toast.error('Failed to add payment');
    }
  };

  const handleDownloadPdf = async () => {
    if (!id || !invoice) return;

    try {
      const blob = await invoiceApi.generatePdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Sent': return 'bg-blue-100 text-blue-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Overdue': return 'bg-red-100 text-red-800';
      case 'Cancelled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading || !invoice) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Invoice {invoice.invoiceNumber}</h1>
          <p className="text-gray-600">
            Created on {format(new Date(invoice.createdAt), 'MMMM dd, yyyy')}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <FiDownload size={18} /> PDF
          </button>
          {invoice.status === 'Draft' && (
            <button
              onClick={handleSendInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <FiSend size={18} /> Send Invoice
            </button>
          )}
          {!invoice.isFullyPaid && invoice.status !== 'Cancelled' && (
            <button
              onClick={() => setShowPaymentForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <FiDollarSign size={18} /> Add Payment
            </button>
          )}
          {invoice.status === 'Draft' && (
            <button
              onClick={() => navigate(`/invoices/${id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              Edit
            </button>
          )}
          {invoice.status !== 'Paid' && invoice.status !== 'Cancelled' && (
            <button
              onClick={handleCancelInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Invoice Details */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">FROM</h3>
                <p className="font-semibold">SmartInvoice Inc.</p>
                <p className="text-gray-600">123 Business St.</p>
                <p className="text-gray-600">New York, NY 10001</p>
                <p className="text-gray-600">contact@smartinvoice.com</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">BILL TO</h3>
                <p className="font-semibold">{invoice.customerName}</p>
                <p className="text-gray-600">{invoice.customerEmail}</p>
                <p className="text-gray-600">Customer ID: {invoice.customerId}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  <FiCalendar className="inline mr-2" size={16} />
                  Issue Date
                </h3>
                <p>{format(new Date(invoice.issueDate), 'MMMM dd, yyyy')}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  <FiCalendar className="inline mr-2" size={16} />
                  Due Date
                </h3>
                <p className={invoice.isOverdue ? 'text-red-600 font-bold' : ''}>
                  {format(new Date(invoice.dueDate), 'MMMM dd, yyyy')}
                  {invoice.isOverdue && ' (Overdue)'}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Status</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(invoice.status)}`}>
                  {invoice.status}
                </span>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mb-8">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Notes</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{invoice.notes}</p>
              </div>
            )}

            {/* Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Description</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Quantity</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Unit Price</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Discount</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{item.description}</p>
                          <p className="text-sm text-gray-500">{item.unitType}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">${item.unitPrice.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        {item.discountPercentage > 0 && (
                          <span className="text-red-600">
                            {item.discountPercentage}% (${item.discountAmount.toFixed(2)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium">${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mt-8">
              <div className="w-64 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span>${invoice.subTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span>${invoice.taxAmount.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>${invoice.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
                {!invoice.isFullyPaid && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>Balance Due:</span>
                    <span>${invoice.balance.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Payments */}
          {invoice.payments.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-xl font-semibold mb-6">Payment History</h3>
              <div className="space-y-4">
                {invoice.payments.map((payment) => (
                  <div key={payment.id} className="flex justify-between items-center p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{payment.paymentMethod}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(payment.paymentDate), 'MMMM dd, yyyy')}
                      </p>
                      {payment.notes && (
                        <p className="text-sm text-gray-600 mt-1">{payment.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">
                        ${payment.amount.toFixed(2)}
                      </p>
                      <p className={`text-sm px-2 py-1 rounded-full inline-block ${
                        payment.status === 'Completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {payment.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Payment Form */}
        {showPaymentForm && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-6">
              <h3 className="text-xl font-semibold mb-6">Add Payment</h3>
              <form onSubmit={handleAddPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <select
                    value={paymentData.paymentMethod}
                    onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Cash">Cash</option>
                    <option value="Check">Check</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border rounded-lg"
                    max={invoice.balance}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Maximum: ${invoice.balance.toFixed(2)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction ID
                  </label>
                  <input
                    type="text"
                    value={paymentData.transactionId}
                    onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Record Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDetail;
