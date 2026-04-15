import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Products from './pages/Products';
import Invoices from './pages/Invoices';
import { useInvoices, useCustomers, useProducts } from './hooks/useStorage';

function AppLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useInvoices();
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useCustomers();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <AppLayout title="Dashboard">
              <Dashboard invoices={invoices} customers={customers} />
            </AppLayout>
          }
        />
        <Route
          path="/customers"
          element={
            <AppLayout title="Customers">
              <Customers
                customers={customers}
                addCustomer={addCustomer}
                updateCustomer={updateCustomer}
                deleteCustomer={deleteCustomer}
              />
            </AppLayout>
          }
        />
        <Route
          path="/products"
          element={
            <AppLayout title="Products">
              <Products
                products={products}
                addProduct={addProduct}
                updateProduct={updateProduct}
                deleteProduct={deleteProduct}
              />
            </AppLayout>
          }
        />
        <Route
          path="/invoices"
          element={
            <AppLayout title="Invoices">
              <Invoices
                invoices={invoices}
                customers={customers}
                products={products}
                addInvoice={addInvoice}
                updateInvoice={updateInvoice}
                deleteInvoice={deleteInvoice}
              />
            </AppLayout>
          }
        />
        <Route
          path="/invoices/new"
          element={
            <AppLayout title="Create Invoice">
              <Invoices
                invoices={invoices}
                customers={customers}
                products={products}
                addInvoice={addInvoice}
                updateInvoice={updateInvoice}
                deleteInvoice={deleteInvoice}
              />
            </AppLayout>
          }
        />
        <Route
          path="/invoices/:id"
          element={
            <AppLayout title="Invoice Details">
              <Invoices
                invoices={invoices}
                customers={customers}
                products={products}
                addInvoice={addInvoice}
                updateInvoice={updateInvoice}
                deleteInvoice={deleteInvoice}
              />
            </AppLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
