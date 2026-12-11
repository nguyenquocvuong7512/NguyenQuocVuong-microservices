import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { extractApiError } from "../../utils/errorHelper";

const ORDER_STATUSES = ["PENDING", "PREPARING", "SERVED", "PAID", "CANCELLED"];

export default function OrderAdminPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusValue, setStatusValue] = useState("PENDING");
    const [noteValue, setNoteValue] = useState("");
    const [updating, setUpdating] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await orderService.getAll();
            setOrders(data);
        } catch (error) {
            const err = extractApiError(error, "Không thể tải danh sách đơn hàng");
            setFeedback({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleViewDetail = async (id) => {
        setFeedback(null);
        try {
            const detail = await orderService.getById(id);
            setSelectedOrder(detail);
            setStatusValue(detail.status || "PENDING");
            setNoteValue(detail.note || "");
        } catch (error) {
            const err = extractApiError(error, "Không thể tải chi tiết đơn hàng");
            setFeedback({ type: "error", text: err.message });
        }
    };

    const handleUpdateOrder = async (e) => {
        e.preventDefault();
        if (!selectedOrder) return;
        setFeedback(null);
        try {
            setUpdating(true);
            const updated = await orderService.update(selectedOrder.id, {
                status: statusValue,
                note: noteValue,
            });
            setSelectedOrder(updated);
            setFeedback({ type: "success", text: `Cập nhật đơn ${updated.orderCode} thành công!` });
            await fetchOrders();
        } catch (error) {
            const err = extractApiError(error, "Không thể cập nhật đơn hàng");
            setFeedback({ type: "error", text: err.message });
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async (id, orderCode) => {
        if (!window.confirm(`Bạn có chắc muốn xóa đơn hàng "${orderCode}"?`)) return;
        setFeedback(null);
        try {
            await orderService.remove(id);
            setFeedback({ type: "success", text: "Xóa đơn hàng thành công!" });
            if (selectedOrder?.id === id) setSelectedOrder(null);
            await fetchOrders();
        } catch (error) {
            const err = extractApiError(error, "Không thể xóa đơn hàng");
            setFeedback({ type: "error", text: err.message });
        }
    };

    return (
        <div>
            <h1 style={{ marginTop: 0 }}>Quản lý Đơn hàng</h1>

            {feedback && (
                <div style={{
                    padding: "10px 14px",
                    marginBottom: 16,
                    borderRadius: 6,
                    background: feedback.type === "success" ? "#dcfce7" : "#fee2e2",
                    color: feedback.type === "success" ? "#166534" : "#991b1b",
                }}>
                    {feedback.text}
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: selectedOrder ? "1.3fr 1fr" : "1fr", gap: 20 }}>
                <div style={{ background: "#fff", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden" }}>
                    {loading ? (
                        <p style={{ padding: 16 }}>Đang tải dữ liệu...</p>
                    ) : orders.length === 0 ? (
                        <p style={{ padding: 16, color: "#6b7280" }}>Chưa có đơn hàng nào.</p>
                    ) : (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                                    <th style={{ padding: 12 }}>Mã đơn</th>
                                    <th style={{ padding: 12 }}>Khách / Loại</th>
                                    <th style={{ padding: 12 }}>Tổng tiền</th>
                                    <th style={{ padding: 12 }}>Trạng thái</th>
                                    <th style={{ padding: 12, width: 170 }}>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((ord) => (
                                    <tr key={ord.id} style={{ borderBottom: "1px solid #f3f4f6", background: selectedOrder?.id === ord.id ? "#eff6ff" : "transparent" }}>
                                        <td style={{ padding: 12, fontWeight: 500 }}>{ord.orderCode}</td>
                                        <td style={{ padding: 12 }}>{ord.customerName || ord.orderType}</td>
                                        <td style={{ padding: 12 }}>{Number(ord.totalAmount).toLocaleString("vi-VN")} đ</td>
                                        <td style={{ padding: 12 }}>{ord.status}</td>
                                        <td style={{ padding: 12, display: "flex", gap: 8 }}>
                                            <button onClick={() => handleViewDetail(ord.id)} style={{ padding: "6px 10px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Chi tiết</button>
                                            <button onClick={() => handleDelete(ord.id, ord.orderCode)} style={{ padding: "6px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Xóa</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {selectedOrder && (
                    <div style={{ background: "#fff", padding: 16, borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", alignSelf: "start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h3 style={{ margin: 0 }}>Chi tiết: {selectedOrder.orderCode}</h3>
                            <button onClick={() => setSelectedOrder(null)} style={{ background: "transparent", border: "none", fontSize: 18, cursor: "pointer" }}>×</button>
                        </div>
                        <p style={{ color: "#4b5563", margin: "8px 0" }}>
                            Loại đơn: <strong>{selectedOrder.orderType}</strong>
                            {selectedOrder.tableId ? ` | Bàn ID: ${selectedOrder.tableId}` : ""}
                        </p>
                        <p style={{ color: "#4b5563", margin: "4px 0 12px" }}>
                            Tổng tiền: <strong style={{ color: "#dc2626" }}>{Number(selectedOrder.totalAmount).toLocaleString("vi-VN")} đ</strong>
                        </p>

                        <h4 style={{ margin: "12px 0 8px" }}>Danh sách món</h4>
                        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16, fontSize: 14 }}>
                            <thead>
                                <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                                    <th style={{ padding: 8 }}>Món</th>
                                    <th style={{ padding: 8 }}>SL</th>
                                    <th style={{ padding: 8 }}>Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(selectedOrder.items || []).map((item) => (
                                    <tr key={item.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                        <td style={{ padding: 8 }}>{item.itemName}</td>
                                        <td style={{ padding: 8 }}>{item.quantity}</td>
                                        <td style={{ padding: 8 }}>{Number(item.subtotal).toLocaleString("vi-VN")} đ</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <form onSubmit={handleUpdateOrder}>
                            <div style={{ marginBottom: 10 }}>
                                <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Cập nhật trạng thái</label>
                                <select
                                    value={statusValue}
                                    onChange={(e) => setStatusValue(e.target.value)}
                                    style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                                >
                                    {ORDER_STATUSES.map((st) => (
                                        <option key={st} value={st}>{st}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ marginBottom: 12 }}>
                                <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Ghi chú</label>
                                <input
                                    type="text"
                                    value={noteValue}
                                    onChange={(e) => setNoteValue(e.target.value)}
                                    style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                                />
                            </div>
                            <button type="submit" disabled={updating} style={{ width: "100%", padding: "8px 16px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
                                {updating ? "Đang cập nhật..." : "Lưu thay đổi"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
