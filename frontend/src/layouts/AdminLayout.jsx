import { NavLink, Outlet } from "react-router-dom";
import { LayoutGrid, Coffee, Armchair, ClipboardList, Package, CreditCard, Users, Store } from "lucide-react";
import { getCurrentUser } from "../services/authService";

const navItems = [
    { to: "/admin/categories", label: "Quản lý Danh mục", icon: LayoutGrid },
    { to: "/admin/menu-items", label: "Quản lý Món nước", icon: Coffee },
    { to: "/admin/tables", label: "Quản lý Bàn", icon: Armchair },
    { to: "/admin/orders", label: "Quản lý Đơn hàng", icon: ClipboardList },
    { to: "/admin/inventory", label: "Quản lý Kho / Nguyên liệu", icon: Package },
    { to: "/admin/payments", label: "Thanh toán & Doanh thu", icon: CreditCard },
    { to: "/admin/customers", label: "Khách hàng", icon: Users },
];

export default function AdminLayout() {
    const currentUser = getCurrentUser();
    return (
        <div
            style={{
                display: "flex",
                minHeight: "100vh",
                background: "#F4F5F7",
                fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
                color: "#111827",
            }}
        >
            <aside
                style={{
                    width: 260,
                    background: "#FFFFFF",
                    borderRight: "1px solid #E5E7EB",
                    padding: "24px 16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                }}
            >
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 10px 24px" }}>
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: 12,
                                background: "#E07A5F",
                                color: "#FFFFFF",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Coffee size={20} strokeWidth={1.8} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: "#111827" }}>Cafe Admin</h2>
                            <span style={{ fontSize: 12, color: "#6B7280" }}>
                                {currentUser.name} ({currentUser.role})
                            </span>
                        </div>
                    </div>

                    <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    style={({ isActive }) => ({
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 10,
                                        padding: "11px 14px",
                                        borderRadius: 14,
                                        textDecoration: "none",
                                        fontSize: 14,
                                        color: isActive ? "#FFFFFF" : "#4B5563",
                                        background: isActive ? "#8B5A2B" : "transparent",
                                        fontWeight: isActive ? 600 : 500,
                                        transition: "all 0.15s ease",
                                    })}
                                >
                                    <Icon size={18} strokeWidth={1.8} />
                                    <span>{item.label}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <NavLink
                    to="/menu"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        padding: "11px 14px",
                        borderRadius: 14,
                        textDecoration: "none",
                        color: "#6F4E37",
                        background: "#FAF7F2",
                        border: "1px solid #E5E7EB",
                        fontWeight: 600,
                        fontSize: 14,
                    }}
                >
                    <Store size={17} strokeWidth={1.8} />
                    Xem trang Khách hàng
                </NavLink>
            </aside>

            <main style={{ flex: 1, padding: 28, overflowY: "auto" }}>
                <Outlet />
            </main>
        </div>
    );
}
