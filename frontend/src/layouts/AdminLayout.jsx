import { NavLink, Outlet } from "react-router-dom";

const navItems = [
    { to: "/admin/categories", label: "Quản lý Danh mục" },
    { to: "/admin/menu-items", label: "Quản lý Món nước" },
    { to: "/admin/tables", label: "Quản lý Bàn" },
    { to: "/admin/orders", label: "Quản lý Đơn hàng" },
];

export default function AdminLayout() {
    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#f4f6f9", fontFamily: "system-ui, sans-serif" }}>
            <aside style={{ width: 240, background: "#1f2937", color: "#fff", padding: "24px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                    <h2 style={{ fontSize: 18, margin: "0 0 24px 8px", color: "#fbbf24" }}>Cafe Admin</h2>
                    <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                style={({ isActive }) => ({
                                    padding: "10px 12px",
                                    borderRadius: 6,
                                    textDecoration: "none",
                                    color: isActive ? "#1f2937" : "#e5e7eb",
                                    background: isActive ? "#fbbf24" : "transparent",
                                    fontWeight: isActive ? 600 : 400,
                                })}
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
                <NavLink
                    to="/menu"
                    style={{
                        padding: "10px 12px",
                        borderRadius: 6,
                        textDecoration: "none",
                        color: "#93c5fd",
                        border: "1px solid #374151",
                        textAlign: "center",
                    }}
                >
                    Xem trang Khách hàng
                </NavLink>
            </aside>
            <main style={{ flex: 1, padding: 28, overflowY: "auto" }}>
                <Outlet />
            </main>
        </div>
    );
}
