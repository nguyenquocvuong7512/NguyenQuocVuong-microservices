import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MenuListPage from "./pages/client/MenuListPage";
import AdminLayout from "./layouts/AdminLayout";
import CategoryAdminPage from "./pages/admin/CategoryAdminPage";
import MenuItemAdminPage from "./pages/admin/MenuItemAdminPage";
import TableAdminPage from "./pages/admin/TableAdminPage";
import OrderAdminPage from "./pages/admin/OrderAdminPage";
import InventoryAdminPage from "./pages/admin/InventoryAdminPage";
import PaymentAdminPage from "./pages/admin/PaymentAdminPage";
import CustomerAdminPage from "./pages/admin/CustomerAdminPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/menu" replace />} />
        <Route path="/menu" element={<MenuListPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/categories" replace />} />
          <Route path="categories" element={<CategoryAdminPage />} />
          <Route path="menu-items" element={<MenuItemAdminPage />} />
          <Route path="tables" element={<TableAdminPage />} />
          <Route path="orders" element={<OrderAdminPage />} />
          <Route path="inventory" element={<InventoryAdminPage />} />
          <Route path="payments" element={<PaymentAdminPage />} />
          <Route path="customers" element={<CustomerAdminPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
