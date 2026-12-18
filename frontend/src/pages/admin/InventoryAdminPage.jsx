import { useEffect, useMemo, useState } from "react";
import { Package, Plus, RefreshCw, Search, AlertTriangle, CheckCircle2, Trash2, Edit3, X } from "lucide-react";
import { inventoryService } from "../../services/inventoryService";

export default function InventoryAdminPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [toast, setToast] = useState(null);

    const [form, setForm] = useState({ menuItemId: "", itemName: "", stockQuantity: "" });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3200);
    };

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const res = await inventoryService.getAll();
            setItems(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            showToast("Không thể tải dữ liệu kho từ Inventory-Service (8083)", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const getStockStatus = (qty) => {
        if (qty <= 0) return { key: "OUT", label: "Hết hàng", bg: "#FEE2E2", color: "#B91C1C", border: "#FECACA" };
        if (qty <= 10) return { key: "LOW", label: "Sắp hết", bg: "#FFEDD5", color: "#C2410C", border: "#FED7AA" };
        return { key: "OK", label: "Còn hàng", bg: "#DCFCE7", color: "#15803D", border: "#BBF7D0" };
    };

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchText =
                item.itemName?.toLowerCase().includes(search.toLowerCase()) ||
                String(item.menuItemId).includes(search.trim());
            const status = getStockStatus(item.stockQuantity ?? 0).key;
            const matchStatus = statusFilter === "ALL" || status === statusFilter;
            return matchText && matchStatus;
        });
    }, [items, search, statusFilter]);

    const stats = useMemo(() => {
        const total = items.length;
        const low = items.filter((i) => i.stockQuantity > 0 && i.stockQuantity <= 10).length;
        const out = items.filter((i) => i.stockQuantity <= 0).length;
        return { total, low, out };
    }, [items]);

    const resetForm = () => {
        setForm({ menuItemId: "", itemName: "", stockQuantity: "" });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const menuItemId = Number(form.menuItemId);
        const stockQuantity = Number(form.stockQuantity);
        if (!form.itemName.trim()) {
            showToast("Vui lòng nhập tên món / nguyên liệu", "error");
            return;
        }
        if (!editingId && (!menuItemId || menuItemId <= 0)) {
            showToast("Mã món (menuItemId) phải là số dương", "error");
            return;
        }
        if (Number.isNaN(stockQuantity) || stockQuantity < 0) {
            showToast("Số lượng tồn phải >= 0", "error");
            return;
        }

        setSubmitting(true);
        try {
            if (editingId) {
                await inventoryService.update(editingId, {
                    itemName: form.itemName.trim(),
                    stockQuantity,
                });
                showToast("Đã cập nhật tồn kho thành công");
            } else {
                await inventoryService.upsert({
                    menuItemId,
                    itemName: form.itemName.trim(),
                    stockQuantity,
                });
                showToast("Đã thêm / cập nhật tồn kho thành công");
            }
            resetForm();
            fetchInventory();
        } catch (err) {
            showToast(err.response?.data?.message || "Lỗi khi lưu tồn kho", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setForm({
            menuItemId: String(item.menuItemId ?? ""),
            itemName: item.itemName ?? "",
            stockQuantity: String(item.stockQuantity ?? 0),
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa mục tồn kho này?")) return;
        try {
            await inventoryService.remove(id);
            showToast("Đã xóa mục tồn kho");
            fetchInventory();
        } catch {
            showToast("Không thể xóa mục tồn kho", "error");
        }
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {toast && (
                <div
                    style={{
                        position: "fixed",
                        top: 20,
                        right: 20,
                        zIndex: 50,
                        padding: "12px 18px",
                        borderRadius: 14,
                        background: toast.type === "error" ? "#FEF2F2" : "#ECFDF5",
                        color: toast.type === "error" ? "#B91C1C" : "#047857",
                        border: `1px solid ${toast.type === "error" ? "#FECACA" : "#A7F3D0"}`,
                        boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                        fontWeight: 500,
                        fontSize: 14,
                    }}
                >
                    {toast.message}
                </div>
            )}

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#111827" }}>Quản lý Kho & Tồn kho</h1>
                    <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6B7280" }}>
                        Đồng bộ tự động với Order-Service qua RabbitMQ (Inventory-Service :8083)
                    </p>
                </div>
                <button
                    onClick={fetchInventory}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "10px 16px",
                        borderRadius: 14,
                        border: "1px solid #E5E7EB",
                        background: "#FFFFFF",
                        color: "#374151",
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: "pointer",
                    }}
                >
                    <RefreshCw size={16} /> Làm mới
                </button>
            </div>

            {/* Bento Summary Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 20, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: "#FEF3C7", color: "#B45309", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Package size={22} />
                    </div>
                    <div>
                        <div style={{ fontSize: 13, color: "#6B7280" }}>Tổng mặt hàng</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>{stats.total}</div>
                    </div>
                </div>
                <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 20, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: "#FFEDD5", color: "#C2410C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <AlertTriangle size={22} />
                    </div>
                    <div>
                        <div style={{ fontSize: 13, color: "#6B7280" }}>Sắp hết hàng (≤ 10)</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: "#C2410C" }}>{stats.low}</div>
                    </div>
                </div>
                <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 20, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: "#FEE2E2", color: "#B91C1C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <CheckCircle2 size={22} />
                    </div>
                    <div>
                        <div style={{ fontSize: 13, color: "#6B7280" }}>Đã hết hàng</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: "#B91C1C" }}>{stats.out}</div>
                    </div>
                </div>
            </div>

            {/* Bento Form Card */}
            <form
                onSubmit={handleSubmit}
                style={{
                    background: "#FFFFFF",
                    border: "1px solid #E5E7EB",
                    borderRadius: 20,
                    padding: 20,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                    alignItems: "end",
                }}
            >
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                        Mã món (Menu ID)
                    </label>
                    <input
                        type="number"
                        min="1"
                        disabled={Boolean(editingId)}
                        placeholder="VD: 1"
                        value={form.menuItemId}
                        onChange={(e) => setForm({ ...form, menuItemId: e.target.value })}
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 12,
                            border: "1px solid #E5E7EB",
                            background: editingId ? "#F3F4F6" : "#FFFFFF",
                            fontSize: 14,
                            boxSizing: "border-box",
                        }}
                    />
                </div>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                        Tên món / Nguyên liệu
                    </label>
                    <input
                        type="text"
                        placeholder="VD: Trà sữa Oolong"
                        value={form.itemName}
                        onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 12,
                            border: "1px solid #E5E7EB",
                            fontSize: 14,
                            boxSizing: "border-box",
                        }}
                    />
                </div>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                        Số lượng tồn
                    </label>
                    <input
                        type="number"
                        min="0"
                        placeholder="VD: 50"
                        value={form.stockQuantity}
                        onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 12,
                            border: "1px solid #E5E7EB",
                            fontSize: 14,
                            boxSizing: "border-box",
                        }}
                    />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            flex: 1,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            padding: "10px 16px",
                            borderRadius: 12,
                            border: "none",
                            background: "#E07A5F",
                            color: "#FFFFFF",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: "pointer",
                        }}
                    >
                        <Plus size={16} /> {editingId ? "Cập nhật" : "Lưu tồn kho"}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            style={{
                                padding: "10px 12px",
                                borderRadius: 12,
                                border: "1px solid #E5E7EB",
                                background: "#FFFFFF",
                                color: "#4B5563",
                                cursor: "pointer",
                            }}
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </form>

            {/* Bento Table Card */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 20, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                    <div style={{ position: "relative", minWidth: 260, flex: 1, maxWidth: 360 }}>
                        <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
                        <input
                            type="text"
                            placeholder="Tìm theo tên hoặc mã món..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "9px 12px 9px 36px",
                                borderRadius: 12,
                                border: "1px solid #E5E7EB",
                                fontSize: 14,
                                boxSizing: "border-box",
                            }}
                        />
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {[
                            { key: "ALL", label: "Tất cả" },
                            { key: "OK", label: "Còn hàng" },
                            { key: "LOW", label: "Sắp hết" },
                            { key: "OUT", label: "Hết hàng" },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setStatusFilter(tab.key)}
                                style={{
                                    padding: "8px 14px",
                                    borderRadius: 12,
                                    border: "1px solid #E5E7EB",
                                    background: statusFilter === tab.key ? "#8B5A2B" : "#F9FAFB",
                                    color: statusFilter === tab.key ? "#FFFFFF" : "#374151",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div style={{ padding: 40, textAlign: "center", color: "#6B7280" }}>Đang tải dữ liệu tồn kho...</div>
                ) : filteredItems.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", color: "#6B7280" }}>
                        Chưa có dữ liệu tồn kho phù hợp.
                    </div>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                            <thead>
                                <tr style={{ borderBottom: "1px solid #E5E7EB", textAlign: "left", color: "#6B7280" }}>
                                    <th style={{ padding: "12px 10px" }}>Mã món</th>
                                    <th style={{ padding: "12px 10px" }}>Tên món / Nguyên liệu</th>
                                    <th style={{ padding: "12px 10px" }}>Số lượng tồn</th>
                                    <th style={{ padding: "12px 10px" }}>Trạng thái</th>
                                    <th style={{ padding: "12px 10px", textAlign: "right" }}>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredItems.map((item) => {
                                    const badge = getStockStatus(item.stockQuantity ?? 0);
                                    return (
                                        <tr key={item.id} style={{ borderBottom: "1px solid #F3F4F6" }}>
                                            <td style={{ padding: "12px 10px", fontWeight: 600, color: "#374151" }}>#{item.menuItemId}</td>
                                            <td style={{ padding: "12px 10px", fontWeight: 500, color: "#111827" }}>{item.itemName}</td>
                                            <td style={{ padding: "12px 10px", fontWeight: 700, color: "#111827" }}>{item.stockQuantity}</td>
                                            <td style={{ padding: "12px 10px" }}>
                                                <span
                                                    style={{
                                                        display: "inline-block",
                                                        padding: "4px 10px",
                                                        borderRadius: 999,
                                                        fontSize: 12,
                                                        fontWeight: 600,
                                                        background: badge.bg,
                                                        color: badge.color,
                                                        border: `1px solid ${badge.border}`,
                                                    }}
                                                >
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td style={{ padding: "12px 10px", textAlign: "right" }}>
                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    title="Chỉnh sửa"
                                                    style={{
                                                        padding: "6px 10px",
                                                        borderRadius: 10,
                                                        border: "1px solid #E5E7EB",
                                                        background: "#FFFFFF",
                                                        color: "#374151",
                                                        cursor: "pointer",
                                                        marginRight: 6,
                                                    }}
                                                >
                                                    <Edit3 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    title="Xóa"
                                                    style={{
                                                        padding: "6px 10px",
                                                        borderRadius: 10,
                                                        border: "1px solid #FECACA",
                                                        background: "#FEF2F2",
                                                        color: "#B91C1C",
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
