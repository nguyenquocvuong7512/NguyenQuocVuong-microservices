import { useEffect, useState } from "react";
import { tableService } from "../../services/tableService";
import { extractApiError } from "../../utils/errorHelper";

const initialForm = { tableName: "", capacity: 4, status: "AVAILABLE" };

export default function TableAdminPage() {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});

    const fetchTables = async () => {
        try {
            setLoading(true);
            const data = await tableService.getAll();
            setTables(data);
        } catch (error) {
            const err = extractApiError(error, "Không thể tải danh sách bàn");
            setFeedback({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTables();
    }, []);

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setFieldErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setFieldErrors({});
        const payload = {
            tableName: form.tableName,
            capacity: form.capacity === "" ? null : Number(form.capacity),
            status: form.status,
        };
        try {
            setSubmitting(true);
            if (editingId) {
                await tableService.update(editingId, payload);
                setFeedback({ type: "success", text: "Cập nhật bàn thành công!" });
            } else {
                await tableService.create(payload);
                setFeedback({ type: "success", text: "Thêm bàn thành công!" });
            }
            resetForm();
            await fetchTables();
        } catch (error) {
            const err = extractApiError(error, "Thao tác thất bại");
            setFeedback({ type: "error", text: err.message });
            setFieldErrors(err.fieldErrors);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (table) => {
        setEditingId(table.id);
        setForm({
            tableName: table.tableName || "",
            capacity: table.capacity ?? 4,
            status: table.status || "AVAILABLE",
        });
        setFieldErrors({});
        setFeedback(null);
    };

    const handleDelete = async (id, tableName) => {
        if (!window.confirm(`Bạn có chắc muốn xóa bàn "${tableName}"?`)) return;
        setFeedback(null);
        try {
            await tableService.remove(id);
            setFeedback({ type: "success", text: "Xóa bàn thành công!" });
            if (editingId === id) resetForm();
            await fetchTables();
        } catch (error) {
            const err = extractApiError(error, "Không thể xóa bàn");
            setFeedback({ type: "error", text: err.message });
        }
    };

    return (
        <div>
            <h1 style={{ marginTop: 0 }}>Quản lý Bàn</h1>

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

            <form onSubmit={handleSubmit} style={{ background: "#fff", padding: 16, borderRadius: 8, marginBottom: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
                <h3 style={{ marginTop: 0 }}>{editingId ? "Cập nhật bàn" : "Thêm bàn mới"}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Tên bàn *</label>
                        <input
                            type="text"
                            value={form.tableName}
                            onChange={(e) => setForm({ ...form, tableName: e.target.value })}
                            placeholder="VD: Bàn 01"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.tableName && <small style={{ color: "#dc2626" }}>{fieldErrors.tableName}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Sức chứa *</label>
                        <input
                            type="number"
                            min={1}
                            value={form.capacity}
                            onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.capacity && <small style={{ color: "#dc2626" }}>{fieldErrors.capacity}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Trạng thái</label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        >
                            <option value="AVAILABLE">Trống (AVAILABLE)</option>
                            <option value="OCCUPIED">Đang có khách (OCCUPIED)</option>
                            <option value="RESERVED">Đã đặt trước (RESERVED)</option>
                        </select>
                    </div>
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <button type="submit" disabled={submitting} style={{ padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
                        {submitting ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm mới"}
                    </button>
                    {editingId && (
                        <button type="button" onClick={resetForm} style={{ padding: "8px 16px", background: "#e5e7eb", border: "none", borderRadius: 6, cursor: "pointer" }}>
                            Hủy
                        </button>
                    )}
                </div>
            </form>

            <div style={{ background: "#fff", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden" }}>
                {loading ? (
                    <p style={{ padding: 16 }}>Đang tải dữ liệu...</p>
                ) : tables.length === 0 ? (
                    <p style={{ padding: 16, color: "#6b7280" }}>Chưa có bàn nào.</p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                                <th style={{ padding: 12 }}>ID</th>
                                <th style={{ padding: 12 }}>Tên bàn</th>
                                <th style={{ padding: 12 }}>Sức chứa</th>
                                <th style={{ padding: 12 }}>Trạng thái</th>
                                <th style={{ padding: 12, width: 160 }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tables.map((t) => (
                                <tr key={t.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                    <td style={{ padding: 12 }}>{t.id}</td>
                                    <td style={{ padding: 12, fontWeight: 500 }}>{t.tableName}</td>
                                    <td style={{ padding: 12 }}>{t.capacity} người</td>
                                    <td style={{ padding: 12 }}>{t.status}</td>
                                    <td style={{ padding: 12, display: "flex", gap: 8 }}>
                                        <button onClick={() => handleEdit(t)} style={{ padding: "6px 10px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Sửa</button>
                                        <button onClick={() => handleDelete(t.id, t.tableName)} style={{ padding: "6px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Xóa</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
