import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEYS = {
  INVOICES: 'invoicehub_invoices',
  CUSTOMERS: 'invoicehub_customers',
  PRODUCTS: 'invoicehub_products',
};

export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

export function useInvoices() {
  const [invoices, setInvoices] = useLocalStorage(STORAGE_KEYS.INVOICES, []);

  const addInvoice = useCallback((invoice) => {
    const newInvoice = {
      ...invoice,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: invoice.status || 'pending',
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    return newInvoice;
  }, [setInvoices]);

  const updateInvoice = useCallback((id, updates) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv))
    );
  }, [setInvoices]);

  const deleteInvoice = useCallback((id) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  }, [setInvoices]);

  const getInvoiceById = useCallback((id) => {
    return invoices.find((inv) => inv.id === id);
  }, [invoices]);

  return { invoices, addInvoice, updateInvoice, deleteInvoice, getInvoiceById };
}

export function useCustomers() {
  const [customers, setCustomers] = useLocalStorage(STORAGE_KEYS.CUSTOMERS, []);

  const addCustomer = useCallback((customer) => {
    const newCustomer = {
      ...customer,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  }, [setCustomers]);

  const updateCustomer = useCallback((id, updates) => {
    setCustomers((prev) =>
      prev.map((cust) => (cust.id === id ? { ...cust, ...updates } : cust))
    );
  }, [setCustomers]);

  const deleteCustomer = useCallback((id) => {
    setCustomers((prev) => prev.filter((cust) => cust.id !== id));
  }, [setCustomers]);

  return { customers, addCustomer, updateCustomer, deleteCustomer };
}

export function useProducts() {
  const [products, setProducts] = useLocalStorage(STORAGE_KEYS.PRODUCTS, []);

  const addProduct = useCallback((product) => {
    const newProduct = {
      ...product,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  }, [setProducts]);

  const updateProduct = useCallback((id, updates) => {
    setProducts((prev) =>
      prev.map((prod) => (prod.id === id ? { ...prod, ...updates } : prod))
    );
  }, [setProducts]);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((prod) => prod.id !== id));
  }, [setProducts]);

  return { products, addProduct, updateProduct, deleteProduct };
}

export const calculateInvoiceTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const tax = subtotal * 0.17;
  const total = subtotal + tax;
  return { subtotal, tax, total };
};
