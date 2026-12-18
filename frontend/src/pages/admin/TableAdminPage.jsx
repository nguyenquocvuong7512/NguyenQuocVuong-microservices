import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, CheckCircle2, AlertCircle } from "lucide-react";
import { tableService } from "../../services/tableService";
import { extractApiError } from "../../utils/errorHelper";
import { filterOutTrashed, getTrashItems, moveToTrash, restoreFromTrash } from "../../utils/trashHelper";
import AdminModal from "../../components/admin/AdminModal";
import TrashModal from "../../components/admin/TrashModal";

const TRASH_KEY = "tables";
const initialForm = { tableName: "", capacity: 4, status: "AVAILABLE" };
const inputCls =
    "w-full rounded-xl border border-gray-300 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition";

export default function TableAdminPage() {
    const [tables, setTables] = useState([]);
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

    const fetchTables = async () => {
        try {
            setLoading(true);
            const data = await tableService.getAll();
            setTables(filterOutTrashed(TRASH_KEY, data));
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể tải danh sách bàn").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTables();
    }, []);

    const openCreate = () => {
        setForm(initialForm);
        setEditingId(null);
        setFieldErrors({});
        setModalOpen(true);
    };

    const openEdit = (tbl) => {
        setForm({
            tableName: tbl.tableName || "",
            capacity: tbl.capacity ?? 4,
            status: tbl.status || "AVAILABLE",
        });
        setEditingId(tbl.id);
        setFieldErrors({});
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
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
                showFeedback("success", "Cập nhật bàn thành công");
            } else {
                await tableService.create(payload);
                showFeedback("success", "Thêm bàn thành công");
            }
            setModalOpen(false);
            await fetchTables();
        } catch (error) {
            const err = extractApiError(error, "Lưu thông tin bàn thất bại");
            setFieldErrors(err.fieldErrors || {});
            showFeedback("error", err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSoftDelete = (tbl) => {
        if (!window.confirm(`Chuyển "${tbl.tableName}" vào thùng rác?`)) return;
        setTrashItems(moveToTrash(TRASH_KEY, tbl));
        setTables((prev) => prev.filter((t) => t.id !== tbl.id));
        showFeedback("success", `Đã chuyển "${tbl.tableName}" vào thùng rác`);
    };

    const handleRestore = (tbl) => {
        setTrashItems(restoreFromTrash(TRASH_KEY, tbl.id));
        fetchTables();
        showFeedback("success", `Đã khôi phục "${tbl.tableName}"`);
    };

    const handlePermanentDelete = async (tbl) => {
        if (!window.confirm(`Xóa vĩnh viễn "${tbl.tableName}"?`)) return;
        try {
            await tableService.remove(tbl.id);
            setTrashItems(restoreFromTrash(TRASH_KEY, tbl.id));
            showFeedback("success", `Đã xóa vĩnh viễn "${tbl.tableName}"`);
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể xóa vĩnh viễn bàn").message);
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
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý Bàn</h1>
                    <p className="text-sm text-gray-500 mt-1">Theo dõi sơ đồ bàn, sức chứa và trạng thái phục vụ</p>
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
                ) : tables.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Chưa có bàn nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F9FAFB] text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                    <th className="px-5 py-3.5">ID</th>
                                    <th className="px-5 py-3.5">Tên bàn</th>
                                    <th className="px-5 py-3.5">Sức chứa</th>
                                    <th className="px-5 py-3.5">Trạng thái</th>
                                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {tables.map((tbl) => (
                                    <tr key={tbl.id} className="hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5 text-gray-500">#{tbl.id}</td>
                                        <td className="px-5 py-3.5 font-semibold text-gray-900">{tbl.tableName}</td>
                                        <td className="px-5 py-3.5 text-gray-600">{tbl.capacity} chỗ</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                                    tbl.status === "AVAILABLE"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-amber-50 text-amber-800"
                                                }`}
                                            >
                                                {tbl.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(tbl)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FDF3E7] text-[#B45309] border border-[#FDE68A] text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                                                >
                                                    <Pencil size={13} />
                                                    Sửa
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSoftDelete(tbl)}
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
                title={editingId ? "Cập nhật bàn" : "Thêm bàn mới"}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tên bàn</label>
                        <input
                            type="text"
                            value={form.tableName}
                            onChange={(e) => setForm({ ...form, tableName: e.target.value })}
                            placeholder="Ví dụ: Bàn 01"
                            className={inputCls}
                            required
                        />
                        {fieldErrors.tableName && <p className="text-xs text-red-600 mt-1">{fieldErrors.tableName}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sức chứa</label>
                            <input
                                type="number"
                                min="1"
                                value={form.capacity}
                                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Trạng thái</label>
                            <select
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                                className={inputCls}
                            >
                                <option value="AVAILABLE">AVAILABLE</option>
                                <option value="OCCUPIED">OCCUPIED</option>
                                <option value="RESERVED">RESERVED</option>
                            </select>
                        </div>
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
                title="Thùng rác Bàn"
                items={trashItems}
                renderLabel={(t) => `${t.tableName} (${t.capacity} chỗ)`}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
            />
        </div>
    );
}
