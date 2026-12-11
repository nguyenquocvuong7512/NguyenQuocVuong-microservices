import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { extractApiError } from "../../utils/errorHelper";

const initialForm = { name: "", description: "" };

export default function CategoryAdminPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoryService.getAll();
            setCategories(data);
        } catch (error) {
            const err = extractApiError(error, "Không thể tải danh sách danh mục");
            setFeedback({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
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
        try {
            setSubmitting(true);
            if (editingId) {
                await categoryService.update(editingId, form);
                setFeedback({ type: "success", text: "Cập nhật danh mục thành công!" });
            } else {
                await categoryService.create(form);
                setFeedback({ type: "success", text: "Thêm danh mục thành công!" });
            }
            resetForm();
            await fetchCategories();
        } catch (error) {
            const err = extractApiError(error, "Thao tác thất bại");
            setFeedback({ type: "error", text: err.message });
            setFieldErrors(err.fieldErrors);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (cat) => {
        setEditingId(cat.id);
        setForm({ name: cat.name || "", description: cat.description || "" });
        setFieldErrors({});
        setFeedback(null);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${name}"?`)) return;
        setFeedback(null);
        try {
            await categoryService.remove(id);
            setFeedback({ type: "success", text: "Xóa danh mục thành công!" });
            if (editingId === id) resetForm();
            await fetchCategories();
        } catch (error) {
            const err = extractApiError(error, "Không thể xóa danh mục");
            setFeedback({ type: "error", text: err.message });
        }
    };

    return (
        <div>
            <h1 style={{ marginTop: 0 }}>Quản lý Danh mục</h1>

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
                <h3 style={{ marginTop: 0 }}>{editingId ? "Cập nhật danh mục" : "Thêm danh mục mới"}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Tên danh mục *</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="VD: Cà phê, Trà sữa"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.name && <small style={{ color: "#dc2626" }}>{fieldErrors.name}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Mô tả</label>
                        <input
                            type="text"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Mô tả ngắn"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.description && <small style={{ color: "#dc2626" }}>{fieldErrors.description}</small>}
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
                ) : categories.length === 0 ? (
                    <p style={{ padding: 16, color: "#6b7280" }}>Chưa có danh mục nào.</p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                                <th style={{ padding: 12 }}>ID</th>
                                <th style={{ padding: 12 }}>Tên danh mục</th>
                                <th style={{ padding: 12 }}>Mô tả</th>
                                <th style={{ padding: 12, width: 160 }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((cat) => (
                                <tr key={cat.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                    <td style={{ padding: 12 }}>{cat.id}</td>
                                    <td style={{ padding: 12, fontWeight: 500 }}>{cat.name}</td>
                                    <td style={{ padding: 12, color: "#4b5563" }}>{cat.description || "-"}</td>
                                    <td style={{ padding: 12, display: "flex", gap: 8 }}>
                                        <button onClick={() => handleEdit(cat)} style={{ padding: "6px 10px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Sửa</button>
                                        <button onClick={() => handleDelete(cat.id, cat.name)} style={{ padding: "6px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Xóa</button>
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
