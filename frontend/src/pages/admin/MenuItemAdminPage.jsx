import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, CheckCircle2, AlertCircle } from "lucide-react";
import { menuService } from "../../services/menuService";
import { categoryService } from "../../services/categoryService";
import { extractApiError } from "../../utils/errorHelper";
import { filterOutTrashed, getTrashItems, moveToTrash, restoreFromTrash } from "../../utils/trashHelper";
import AdminModal from "../../components/admin/AdminModal";
import TrashModal from "../../components/admin/TrashModal";

const TRASH_KEY = "menu_items";
const initialForm = {
    name: "",
    price: "",
    description: "",
    imageUrl: "",
    isAvailable: true,
    categoryId: "",
};
const inputCls =
    "w-full rounded-xl border border-gray-300 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition";

export default function MenuItemAdminPage() {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [trashItems, setTrashItems] = useState(() => getTrashItems(TRASH_KEY));
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [trashOpen, setTrashOpen] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});

    const showFeedback = (type, text) => {
        setFeedback({ type, text });
        setTimeout(() => setFeedback(null), 3500);
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            const [menuData, catData] = await Promise.all([
                menuService.getAll(),
                categoryService.getAll(),
            ]);
            setItems(filterOutTrashed(TRASH_KEY, menuData));
            setCategories(Array.isArray(catData) ? catData : []);
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể tải danh sách món nước").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openCreate = () => {
        setForm(initialForm);
        setEditingId(null);
        setFieldErrors({});
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setForm({
            name: item.name || "",
            price: item.price ?? "",
            description: item.description || "",
            imageUrl: item.imageUrl || "",
            isAvailable: item.isAvailable ?? true,
            categoryId: item.categoryId ?? item.category?.id ?? "",
        });
        setEditingId(item.id);
        setFieldErrors({});
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFieldErrors({});
        const payload = {
            ...form,
            price: Number(form.price),
            categoryId: form.categoryId ? Number(form.categoryId) : null,
        };
        try {
            setSubmitting(true);
            if (editingId) {
                await menuService.update(editingId, payload);
                showFeedback("success", "Cập nhật món nước thành công");
            } else {
                await menuService.create(payload);
                showFeedback("success", "Thêm món nước thành công");
            }
            setModalOpen(false);
            await fetchData();
        } catch (error) {
            const err = extractApiError(error, "Lưu món nước thất bại");
            setFieldErrors(err.fieldErrors || {});
            showFeedback("error", err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSoftDelete = (item) => {
        if (!window.confirm(`Chuyển món "${item.name}" vào thùng rác?`)) return;
        setTrashItems(moveToTrash(TRASH_KEY, item));
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        showFeedback("success", `Đã chuyển "${item.name}" vào thùng rác`);
    };

    const handleRestore = (item) => {
        setTrashItems(restoreFromTrash(TRASH_KEY, item.id));
        fetchData();
        showFeedback("success", `Đã khôi phục "${item.name}"`);
    };

    const handlePermanentDelete = async (item) => {
        if (!window.confirm(`Xóa vĩnh viễn món "${item.name}"?`)) return;
        try {
            await menuService.remove(item.id);
            setTrashItems(restoreFromTrash(TRASH_KEY, item.id));
            showFeedback("success", `Đã xóa vĩnh viễn "${item.name}"`);
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể xóa vĩnh viễn món nước").message);
        }
    };

    return (
        <div className="space-y-6">
            {feedback && (
                <div
                    className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium ${
                        feedback.type === "success"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : "bg-red-50 border-red-200 text-red-800"
                    }`}
                >
                    {feedback.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                    <span>{feedback.text}</span>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý Món nước</h1>
                    <p className="text-sm text-gray-500 mt-1">Cập nhật thực đơn, giá bán và trạng thái phục vụ</p>
                </div>
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setTrashOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                    >
                        <Trash2 size={16} />
                        <span>Thùng rác</span>
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs font-bold text-gray-700">
                            {trashItems.length}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-sm font-semibold transition cursor-pointer"
                    >
                        <Plus size={16} />
                        Thêm mới
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">Đang tải dữ liệu...</div>
                ) : items.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Chưa có món nước nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F9FAFB] text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                    <th className="px-5 py-3.5">Tên món</th>
                                    <th className="px-5 py-3.5">Danh mục</th>
                                    <th className="px-5 py-3.5">Giá bán</th>
                                    <th className="px-5 py-3.5">Trạng thái</th>
                                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {items.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5 font-semibold text-gray-900">{item.name}</td>
                                        <td className="px-5 py-3.5 text-gray-600">
                                            {item.categoryName || item.category?.name || "-"}
                                        </td>
                                        <td className="px-5 py-3.5 font-semibold text-[#6F4E37]">
                                            {Number(item.price).toLocaleString("vi-VN")} đ
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                                    item.isAvailable !== false
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {item.isAvailable !== false ? "Đang bán" : "Tạm ngưng"}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(item)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FDF3E7] text-[#B45309] border border-[#FDE68A] text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                                                >
                                                    <Pencil size={13} />
                                                    Sửa
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSoftDelete(item)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] text-xs font-semibold hover:bg-red-100 cursor-pointer"
                                                >
                                                    <Trash2 size={13} />
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <AdminModal
                open={modalOpen}
                title={editingId ? "Cập nhật món nước" : "Thêm món nước mới"}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tên món</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Ví dụ: Cà phê sữa đá"
                            className={inputCls}
                            required
                        />
                        {fieldErrors.name && <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Giá (VNĐ)</label>
                            <input
                                type="number"
                                min="0"
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                className={inputCls}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Danh mục</label>
                            <select
                                value={form.categoryId}
                                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                                className={inputCls}
                            >
                                <option value="">-- Chọn danh mục --</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">URL hình ảnh (tùy chọn)</label>
                        <input
                            type="text"
                            value={form.imageUrl}
                            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                            placeholder="https://..."
                            className={inputCls}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            id="isAvailable"
                            type="checkbox"
                            checked={form.isAvailable}
                            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                            className="rounded border-gray-300"
                        />
                        <label htmlFor="isAvailable" className="text-sm text-gray-700 font-medium">
                            Đang mở bán
                        </label>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                        >
                            {submitting ? "Đang lưu..." : editingId ? "Cập nhật" : "Lưu"}
                        </button>
                    </div>
                </form>
            </AdminModal>

            <TrashModal
                open={trashOpen}
                onClose={() => setTrashOpen(false)}
                title="Thùng rác Món nước"
                items={trashItems}
                renderLabel={(x) => `${x.name} - ${Number(x.price).toLocaleString("vi-VN")} đ`}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
            />
        </div>
    );
}
