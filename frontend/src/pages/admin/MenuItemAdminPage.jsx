import { useEffect, useState } from "react";
import { menuService } from "../../services/menuService";
import { categoryService } from "../../services/categoryService";
import { extractApiError } from "../../utils/errorHelper";

const initialForm = {
    name: "",
    price: "",
    description: "",
    imageUrl: "",
    isAvailable: true,
    categoryId: "",
};

export default function MenuItemAdminPage() {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});

    const fetchData = async () => {
        try {
            setLoading(true);
            const [menuData, catData] = await Promise.all([
                menuService.getAll(),
                categoryService.getAll(),
            ]);
            setItems(menuData);
            setCategories(catData);
        } catch (error) {
            const err = extractApiError(error, "Không thể tải danh sách món nước");
            setFeedback({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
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
            name: form.name,
            price: form.price === "" ? null : Number(form.price),
            description: form.description,
            imageUrl: form.imageUrl,
            isAvailable: form.isAvailable,
            categoryId: form.categoryId === "" ? null : Number(form.categoryId),
        };
        try {
            setSubmitting(true);
            if (editingId) {
                await menuService.update(editingId, payload);
                setFeedback({ type: "success", text: "Cập nhật món nước thành công!" });
            } else {
                await menuService.create(payload);
                setFeedback({ type: "success", text: "Thêm món nước thành công!" });
            }
            resetForm();
            await fetchData();
        } catch (error) {
            const err = extractApiError(error, "Thao tác thất bại");
            setFeedback({ type: "error", text: err.message });
            setFieldErrors(err.fieldErrors);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setForm({
            name: item.name || "",
            price: item.price ?? "",
            description: item.description || "",
            imageUrl: item.imageUrl || "",
            isAvailable: item.isAvailable ?? true,
            categoryId: item.categoryId ?? "",
        });
        setFieldErrors({});
        setFeedback(null);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Bạn có chắc muốn xóa món "${name}"?`)) return;
        setFeedback(null);
        try {
            await menuService.remove(id);
            setFeedback({ type: "success", text: "Xóa món nước thành công!" });
            if (editingId === id) resetForm();
            await fetchData();
        } catch (error) {
            const err = extractApiError(error, "Không thể xóa món nước");
            setFeedback({ type: "error", text: err.message });
        }
    };

    return (
        <div>
            <h1 style={{ marginTop: 0 }}>Quản lý Món nước</h1>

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
                <h3 style={{ marginTop: 0 }}>{editingId ? "Cập nhật món nước" : "Thêm món nước mới"}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Tên món *</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="VD: Trà sữa trân châu"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.name && <small style={{ color: "#dc2626" }}>{fieldErrors.name}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Giá (VNĐ) *</label>
                        <input
                            type="number"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            placeholder="VD: 35000"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                        {fieldErrors.price && <small style={{ color: "#dc2626" }}>{fieldErrors.price}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Danh mục *</label>
                        <select
                            value={form.categoryId}
                            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        >
                            <option value="">-- Chọn danh mục --</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                        {fieldErrors.categoryId && <small style={{ color: "#dc2626" }}>{fieldErrors.categoryId}</small>}
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>URL Hình ảnh</label>
                        <input
                            type="text"
                            value={form.imageUrl}
                            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                            placeholder="https://..."
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Mô tả</label>
                        <input
                            type="text"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Mô tả món"
                            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
                        />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", paddingTop: 22 }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                            <input
                                type="checkbox"
                                checked={form.isAvailable}
                                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                            />
                            Còn hàng (Đang bán)
                        </label>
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
                ) : items.length === 0 ? (
                    <p style={{ padding: 16, color: "#6b7280" }}>Chưa có món nước nào.</p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                                <th style={{ padding: 12 }}>ID</th>
                                <th style={{ padding: 12 }}>Tên món</th>
                                <th style={{ padding: 12 }}>Danh mục</th>
                                <th style={{ padding: 12 }}>Giá</th>
                                <th style={{ padding: 12 }}>Trạng thái</th>
                                <th style={{ padding: 12, width: 160 }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                    <td style={{ padding: 12 }}>{item.id}</td>
                                    <td style={{ padding: 12, fontWeight: 500 }}>{item.name}</td>
                                    <td style={{ padding: 12 }}>{item.categoryName || "-"}</td>
                                    <td style={{ padding: 12 }}>{Number(item.price).toLocaleString("vi-VN")} đ</td>
                                    <td style={{ padding: 12 }}>
                                        <span style={{
                                            padding: "2px 8px",
                                            borderRadius: 12,
                                            fontSize: 12,
                                            background: item.isAvailable ? "#dcfce7" : "#fee2e2",
                                            color: item.isAvailable ? "#166534" : "#991b1b",
                                        }}>
                                            {item.isAvailable ? "Còn hàng" : "Hết hàng"}
                                        </span>
                                    </td>
                                    <td style={{ padding: 12, display: "flex", gap: 8 }}>
                                        <button onClick={() => handleEdit(item)} style={{ padding: "6px 10px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Sửa</button>
                                        <button onClick={() => handleDelete(item.id, item.name)} style={{ padding: "6px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Xóa</button>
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
