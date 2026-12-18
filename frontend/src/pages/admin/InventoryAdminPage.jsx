import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil, CheckCircle2, AlertCircle } from "lucide-react";
import { inventoryService } from "../../services/inventoryService";
import { filterOutTrashed, getTrashItems, moveToTrash, restoreFromTrash } from "../../utils/trashHelper";
import AdminModal from "../../components/admin/AdminModal";
import TrashModal from "../../components/admin/TrashModal";

const TRASH_KEY = "inventories";
const inputCls =
    "w-full rounded-xl border border-gray-300 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition";

export default function InventoryAdminPage() {
    const [items, setItems] = useState([]);
    const [trashItems, setTrashItems] = useState(() => getTrashItems(TRASH_KEY));
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [toast, setToast] = useState(null);

    const [form, setForm] = useState({ menuItemId: "", itemName: "", stockQuantity: "" });
    const [editingId, setEditingId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [trashOpen, setTrashOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3200);
    };

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const res = await inventoryService.getAll();
            setItems(filterOutTrashed(TRASH_KEY, Array.isArray(res.data) ? res.data : []));
        } catch {
            showToast("Không thể tải dữ liệu kho từ Inventory-Service (8083)", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const filteredItems = useMemo(() => {
        return items.filter((it) =>
            (it.itemName || "").toLowerCase().includes(search.trim().toLowerCase())
        );
    }, [items, search]);

    const openCreate = () => {
        setForm({ menuItemId: "", itemName: "", stockQuantity: "" });
        setEditingId(null);
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setForm({
            menuItemId: item.menuItemId ?? "",
            itemName: item.itemName ?? "",
            stockQuantity: item.stockQuantity ?? 0,
        });
        setEditingId(item.id);
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                menuItemId: Number(form.menuItemId),
                itemName: form.itemName.trim(),
                stockQuantity: Number(form.stockQuantity),
            };
            if (editingId) {
                await inventoryService.update(editingId, payload);
                showToast("Cập nhật tồn kho thành công");
            } else {
                await inventoryService.create(payload);
                showToast("Thêm tồn kho thành công");
            }
            setModalOpen(false);
            await fetchInventory();
        } catch (err) {
            showToast(err.response?.data?.message || "Lưu tồn kho thất bại", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSoftDelete = (item) => {
        if (!window.confirm(`Chuyển "${item.itemName}" vào thùng rác?`)) return;
        setTrashItems(moveToTrash(TRASH_KEY, item));
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        showToast(`Đã chuyển "${item.itemName}" vào thùng rác`);
    };

    const handleRestore = (item) => {
        setTrashItems(restoreFromTrash(TRASH_KEY, item.id));
        fetchInventory();
        showToast(`Đã khôi phục "${item.itemName}"`);
    };

    const handlePermanentDelete = async (item) => {
        if (!window.confirm(`Xóa vĩnh viễn "${item.itemName}"?`)) return;
        try {
            await inventoryService.remove(item.id);
            setTrashItems(restoreFromTrash(TRASH_KEY, item.id));
            showToast(`Đã xóa vĩnh viễn "${item.itemName}"`);
        } catch {
            showToast("Không thể xóa vĩnh viễn mục kho", "error");
        }
    };

    return (
        <div className="space-y-6">
            {toast && (
                <div
                    className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium ${
                        toast.type === "success"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : "bg-red-50 border-red-200 text-red-800"
                    }`}
                >
                    {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                    <span>{toast.message}</span>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý Kho / Nguyên liệu</h1>
                    <p className="text-sm text-gray-500 mt-1">Theo dõi số lượng tồn kho và tự động trừ khi có đơn hàng</p>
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

            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                <div className="relative max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm theo tên món / nguyên liệu..."
                        className={`${inputCls} pl-10`}
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">Đang tải dữ liệu...</div>
                ) : filteredItems.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Không có dữ liệu tồn kho.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F9FAFB] text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                    <th className="px-5 py-3.5">MenuItem ID</th>
                                    <th className="px-5 py-3.5">Tên món / Nguyên liệu</th>
                                    <th className="px-5 py-3.5">Tồn kho</th>
                                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5 text-gray-500">#{item.menuItemId}</td>
                                        <td className="px-5 py-3.5 font-semibold text-gray-900">{item.itemName}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                    item.stockQuantity <= 5
                                                        ? "bg-red-50 text-red-700"
                                                        : "bg-emerald-50 text-emerald-700"
                                                }`}
                                            >
                                                {item.stockQuantity}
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
                title={editingId ? "Cập nhật tồn kho" : "Thêm tồn kho mới"}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">MenuItem ID</label>
                        <input
                            type="number"
                            value={form.menuItemId}
                            onChange={(e) => setForm({ ...form, menuItemId: e.target.value })}
                            className={inputCls}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tên món / Nguyên liệu</label>
                        <input
                            type="text"
                            value={form.itemName}
                            onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                            className={inputCls}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Số lượng tồn</label>
                        <input
                            type="number"
                            min="0"
                            value={form.stockQuantity}
                            onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                            className={inputCls}
                            required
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
                title="Thùng rác Kho"
                items={trashItems}
                renderLabel={(x) => `${x.itemName} (Tồn: ${x.stockQuantity})`}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
            />
        </div>
    );
}
