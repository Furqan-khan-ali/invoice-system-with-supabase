import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Plus, Search, Filter, FileText, Eye, Edit2, Trash2, Download, ArrowLeft, Check } from 'lucide-react';
import { formatCurrency, formatDate } from '../hooks/useStorage';
import InvoiceForm from '../components/InvoiceForm';

export default function Invoices({ invoices, customers, products, addInvoice, updateInvoice, deleteInvoice }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const customer = customers.find((c) => c.id === inv.customerId);
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer?.phone.includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, customers, searchTerm, statusFilter]);

  const selectedInvoice = id ? invoices.find((inv) => inv.id === id) : null;

  const handleSave = (data) => {
    if (editingInvoice) {
      updateInvoice(editingInvoice.id, data);
      setEditingInvoice(null);
    } else {
      addInvoice(data);
      setIsCreating(false);
    }
  };

  const handleDelete = (invoiceId) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      deleteInvoice(invoiceId);
      if (id) navigate('/invoices');
    }
  };

  const handleStatusChange = (invoiceId, newStatus) => {
    updateInvoice(invoiceId, { status: newStatus });
  };

  const statusColors = {
    paid: 'bg-success/10 text-success',
    pending: 'bg-warning/10 text-warning',
    overdue: 'bg-danger/10 text-danger',
    cancelled: 'bg-gray-100 text-gray-500',
  };

  if (selectedInvoice) {
    const customer = customers.find((c) => c.id === selectedInvoice.customerId);
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/invoices"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text" />
            </Link>
            <h1 className="text-2xl font-bold text-text">Invoice Details</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditingInvoice(selectedInvoice)}
              className="flex items-center gap-2 px-4 py-2 border border-border text-text font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => handleDelete(selectedInvoice.id)}
              className="flex items-center gap-2 px-4 py-2 border border-danger text-danger font-medium rounded-lg hover:bg-danger/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-border">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-text mb-2">
                  {selectedInvoice.invoiceNumber}
                </h2>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-text-muted">Invoice Date: </span>
                    <span className="font-medium text-text">
                      {formatDate(selectedInvoice.date)}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted">Due Date: </span>
                    <span className="font-medium text-text">
                      {selectedInvoice.dueDate ? formatDate(selectedInvoice.dueDate) : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <span
                  className={`inline-flex px-3 py-1 text-sm font-medium rounded-full capitalize ${
                    statusColors[selectedInvoice.status]
                  }`}
                >
                  {selectedInvoice.status}
                </span>
                <select
                  value={selectedInvoice.status}
                  onChange={(e) => handleStatusChange(selectedInvoice.id, e.target.value)}
                  className="px-3 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="pending">Mark as Pending</option>
                  <option value="paid">Mark as Paid</option>
                  <option value="overdue">Mark as Overdue</option>
                  <option value="cancelled">Mark as Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 border-b border-border bg-gray-50">
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">
              Bill To
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-text">{customer?.name || 'Unknown'}</p>
                <p className="text-text-muted">{customer?.phone}</p>
                <p className="text-text-muted">{customer?.email}</p>
              </div>
              <div>
                <p className="text-text-muted">{customer?.address}</p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 text-sm font-semibold text-text">Description</th>
                  <th className="text-center py-3 text-sm font-semibold text-text">Quantity</th>
                  <th className="text-right py-3 text-sm font-semibold text-text">Price</th>
                  <th className="text-right py-3 text-sm font-semibold text-text">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {selectedInvoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="py-4 text-text">{item.description}</td>
                    <td className="py-4 text-center text-text">{item.quantity}</td>
                    <td className="py-4 text-right text-text">{formatCurrency(item.price)}</td>
                    <td className="py-4 text-right font-medium text-text">
                      {formatCurrency(item.quantity * item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end mt-8">
              <div className="w-full sm:w-80 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Subtotal</span>
                  <span className="font-medium text-text">
                    {formatCurrency(selectedInvoice.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">GST (17%)</span>
                  <span className="font-medium text-text">
                    {formatCurrency(selectedInvoice.tax)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-border">
                  <span className="font-semibold text-text">Total</span>
                  <span className="font-bold text-xl text-primary">
                    {formatCurrency(selectedInvoice.total)}
                  </span>
                </div>
              </div>
            </div>

            {selectedInvoice.notes && (
              <div className="mt-8 pt-6 border-t border-border">
                <h4 className="text-sm font-semibold text-text mb-2">Notes</h4>
                <p className="text-text-muted">{selectedInvoice.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (editingInvoice) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setEditingInvoice(null)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-text" />
          </button>
          <h1 className="text-2xl font-bold text-text">Edit Invoice</h1>
        </div>
        <div className="bg-white p-6 rounded-xl border border-border">
          <InvoiceForm
            customers={customers}
            products={products}
            onSave={handleSave}
            onCancel={() => setEditingInvoice(null)}
            initialData={editingInvoice}
          />
        </div>
      </div>
    );
  }

  if (isCreating) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreating(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-text" />
          </button>
          <h1 className="text-2xl font-bold text-text">Create Invoice</h1>
        </div>
        <div className="bg-white p-6 rounded-xl border border-border">
          <InvoiceForm
            customers={customers}
            products={products}
            onSave={handleSave}
            onCancel={() => setIsCreating(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-text">Invoices</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-border space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search by invoice number, customer name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-text-muted" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((invoice) => {
                  const customer = customers.find((c) => c.id === invoice.customerId);
                  return (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-text">
                          {invoice.invoiceNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text">{customer?.name || 'Unknown'}</div>
                        <div className="text-sm text-text-muted">{customer?.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text">{formatDate(invoice.date)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-text">
                          {formatCurrency(invoice.total)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full capitalize ${
                            statusColors[invoice.status] || 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/invoices/${invoice.id}`}
                            className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setEditingInvoice(invoice)}
                            className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(invoice.id)}
                            className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-text-muted">No invoices found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
