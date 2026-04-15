import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, X } from 'lucide-react';
import { formatCurrency, calculateInvoiceTotals } from '../hooks/useStorage';

export default function InvoiceForm({
  customers,
  products,
  onSave,
  onCancel,
  initialData = null,
}) {
  const [formData, setFormData] = useState({
    customerId: '',
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    items: [{ productId: '', quantity: 1, price: 0, description: '' }],
    notes: '',
    status: 'pending',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm)
  );

  const selectedCustomer = customers.find((c) => c.id === formData.customerId);

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1, price: 0, description: '' }],
    }));
  };

  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleProductSelect = (index, productId) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      updateItem(index, 'productId', productId);
      updateItem(index, 'price', product.price);
      updateItem(index, 'description', product.name);
    }
  };

  const totals = calculateInvoiceTotals(formData.items);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...formData, ...totals });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-text mb-1">
            Invoice Number
          </label>
          <input
            type="text"
            value={formData.invoiceNumber}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, invoiceNumber: e.target.value }))
            }
            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">
            Invoice Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, date: e.target.value }))
            }
            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">
            Due Date
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, dueDate: e.target.value }))
            }
            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, status: e.target.value }))
            }
            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="relative">
        <label className="block text-sm font-medium text-text mb-1">
          Customer *
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search customer by name or phone..."
            value={
              selectedCustomer
                ? `${selectedCustomer.name} (${selectedCustomer.phone})`
                : searchTerm
            }
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowCustomerDropdown(true);
              if (!e.target.value) {
                setFormData((prev) => ({ ...prev, customerId: '' }));
              }
            }}
            onFocus={() => setShowCustomerDropdown(true)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
          {selectedCustomer && (
            <button
              type="button"
              onClick={() => {
                setFormData((prev) => ({ ...prev, customerId: '' }));
                setSearchTerm('');
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-text-muted hover:text-text" />
            </button>
          )}
        </div>
        {showCustomerDropdown && filteredCustomers.length > 0 && !selectedCustomer && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
            {filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                type="button"
                onClick={() => {
                  setFormData((prev) => ({ ...prev, customerId: customer.id }));
                  setSearchTerm('');
                  setShowCustomerDropdown(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
              >
                <div className="font-medium text-text">{customer.name}</div>
                <div className="text-sm text-text-muted">{customer.phone}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-text">Items</label>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
        <div className="space-y-3">
          {formData.items.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-12 gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <div className="col-span-12 sm:col-span-5">
                <select
                  value={item.productId}
                  onChange={(e) => handleProductSelect(index, e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                >
                  <option value="">Select Product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({formatCurrency(product.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, 'quantity', parseInt(e.target.value) || 1)
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  type="number"
                  min="0"
                  value={item.price}
                  onChange={(e) =>
                    updateItem(index, 'price', parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                />
              </div>
              <div className="col-span-3 sm:col-span-2 flex items-center">
                <span className="text-sm font-medium text-text">
                  {formatCurrency(item.quantity * item.price)}
                </span>
              </div>
              <div className="col-span-1 flex items-center justify-end">
                {formData.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="p-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <div className="w-full sm:w-80 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Subtotal</span>
            <span className="font-medium text-text">{formatCurrency(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">GST (17%)</span>
            <span className="font-medium text-text">{formatCurrency(totals.tax)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-border">
            <span className="font-semibold text-text">Total</span>
            <span className="font-bold text-lg text-primary">
              {formatCurrency(totals.total)}
            </span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, notes: e.target.value }))
          }
          rows={3}
          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          placeholder="Add any additional notes..."
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 border border-border text-text font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!formData.customerId || formData.items.length === 0}
          className="px-6 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {initialData ? 'Update Invoice' : 'Create Invoice'}
        </button>
      </div>
    </form>
  );
}
