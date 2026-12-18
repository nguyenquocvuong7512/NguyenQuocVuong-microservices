import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, CheckCircle2, AlertCircle } from "lucide-react";
import { categoryService } from "../../services/categoryService";
import { extractApiError } from "../../utils/errorHelper";
import { filterOutTrashed, getTrashItems, moveToTrash, restoreFromTrash } from "../../utils/trashHelper";
import AdminModal from "../../components/admin/AdminModal";
import TrashModal from "../../components/admin/TrashModal";

const TRASH_KEY = "categories";
const initialForm = { name: "", description: "" };
const inputCls =
    "w-full rounded-xl border border-gray-300 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition";

export default function CategoryAdminPage() {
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

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoryService.getAll();
            setCategories(filterOutTrashed(TRASH_KEY, data));
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể tải danh sách danh mục").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const openCreate = () => {
        setForm(initialForm);
        setEditingId(null);
        setFieldErrors({});
        setModalOpen(true);
    };

    const openEdit = (cat) => {
        setForm({ name: cat.name || "", description: cat.description || "" });
        setEditingId(cat.id);
        setFieldErrors({});
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFieldErrors({});
        try {
            setSubmitting(true);
            if (editingId) {
                await categoryService.update(editingId, form);
                showFeedback("success", "Cập nhật danh mục thành công");
            } else {
                await categoryService.create(form);
                showFeedback("success", "Thêm danh mục thành công");
            }
            setModalOpen(false);
            await fetchCategories();
        } catch (error) {
            const err = extractApiError(error, "Lưu danh mục thất bại");
            setFieldErrors(err.fieldErrors || {});
            showFeedback("error", err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSoftDelete = (cat) => {
        if (!window.confirm(`Chuyển danh mục "${cat.name}" vào thùng rác?`)) return;
        const updatedTrash = moveToTrash(TRASH_KEY, cat);
        setTrashItems(updatedTrash);
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        showFeedback("success", `Đã chuyển "${cat.name}" vào thùng rác`);
    };

    const handleRestore = (cat) => {
        const updatedTrash = restoreFromTrash(TRASH_KEY, cat.id);
        setTrashItems(updatedTrash);
        fetchCategories();
        showFeedback("success", `Đã khôi phục "${cat.name}"`);
    };

    const handlePermanentDelete = async (cat) => {
        if (!window.confirm(`Xóa vĩnh viễn danh mục "${cat.name}"?`)) return;
        try {
            await categoryService.remove(cat.id);
            const updatedTrash = restoreFromTrash(TRASH_KEY, cat.id);
            setTrashItems(updatedTrash);
            showFeedback("success", `Đã xóa vĩnh viễn "${cat.name}"`);
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể xóa vĩnh viễn danh mục").message);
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
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý Danh mục</h1>
                    <p className="text-sm text-gray-500 mt-1">Phân loại nhóm đồ uống và sản phẩm của quán</p>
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
                ) : categories.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Chưa có danh mục nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F9FAFB] text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                    <th className="px-5 py-3.5">ID</th>
                                    <th className="px-5 py-3.5">Tên danh mục</th>
                                    <th className="px-5 py-3.5">Mô tả</th>
                                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5 text-gray-500">#{cat.id}</td>
                                        <td className="px-5 py-3.5 font-semibold text-gray-900">{cat.name}</td>
                                        <td className="px-5 py-3.5 text-gray-600">{cat.description || "-"}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(cat)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FDF3E7] text-[#B45309] border border-[#FDE68A] text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                                                >
                                                    <Pencil size={13} />
                                                    Sửa
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSoftDelete(cat)}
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
                title={editingId ? "Cập nhật danh mục" : "Thêm danh mục mới"}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tên danh mục</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Ví dụ: Cà phê"
                            className={inputCls}
                            required
                        />
                        {fieldErrors.name && <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Mô tả</label>
                        <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Mô tả ngắn gọn..."
                            className={inputCls}
                        />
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
                title="Thùng rác Danh mục"
                items={trashItems}
                renderLabel={(c) => `${c.name} (#${c.id})`}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
            />
        </div>
    );
}
