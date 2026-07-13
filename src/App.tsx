import type { ReactElement } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Tickets } from './pages/Tickets';
import { TicketCreate } from './pages/TicketCreate';
import { TicketDetail } from './pages/TicketDetail';
import { Customers } from './pages/Customers';
import { CustomerCreate } from './pages/CustomerCreate';
import { CustomerDetail } from './pages/CustomerDetail';
import { Warehouse } from './pages/Warehouse';
import { WarehouseItemCreate } from './pages/WarehouseItemCreate';
import { WarehouseItemDetail } from './pages/WarehouseItemDetail';
import { PricingCatalog } from './pages/PricingCatalog';
import { Invoices } from './pages/Invoices';
import { InvoiceDetail } from './pages/InvoiceDetail';
import { Warranties } from './pages/Warranties';
import { WarrantyDetail } from './pages/WarrantyDetail';
import { Shop } from './pages/Shop';
import { ShopOrderCreate } from './pages/ShopOrderCreate';
import { ShopOrderDetail } from './pages/ShopOrderDetail';

function withLayout(element: ReactElement) {
  return (
    <ProtectedRoute>
      <Layout>{element}</Layout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={withLayout(<Dashboard />)} />
          <Route path="/tickets" element={withLayout(<Tickets />)} />
          <Route path="/tickets/new" element={withLayout(<TicketCreate />)} />
          <Route path="/tickets/:id" element={withLayout(<TicketDetail />)} />
          <Route path="/customers" element={withLayout(<Customers />)} />
          <Route path="/customers/new" element={withLayout(<CustomerCreate />)} />
          <Route path="/customers/:id" element={withLayout(<CustomerDetail />)} />
          <Route path="/warehouse" element={withLayout(<Warehouse />)} />
          <Route path="/warehouse/new" element={withLayout(<WarehouseItemCreate />)} />
          <Route path="/warehouse/:id" element={withLayout(<WarehouseItemDetail />)} />
          <Route path="/pricing-catalog" element={withLayout(<PricingCatalog />)} />
          <Route path="/invoices" element={withLayout(<Invoices />)} />
          <Route path="/invoices/:id" element={withLayout(<InvoiceDetail />)} />
          <Route path="/warranties" element={withLayout(<Warranties />)} />
          <Route path="/warranties/:id" element={withLayout(<WarrantyDetail />)} />
          <Route path="/shop" element={withLayout(<Shop />)} />
          <Route path="/shop/new" element={withLayout(<ShopOrderCreate />)} />
          <Route path="/shop/:id" element={withLayout(<ShopOrderDetail />)} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
