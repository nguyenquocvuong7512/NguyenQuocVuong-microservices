import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Eye, CreditCard, CheckCircle2, AlertCircle } from "lucide-react";
import { orderService } from "../../services/orderService";
import { extractApiError } from "../../utils/errorHelper";
import { filterOutTrashed, getTrashItems, moveToTrash, restoreFromTrash } from "../../utils/trashHelper";
import AdminModal from "../../components/admin/AdminModal";
import TrashModal from "../../components/admin/TrashModal";

const TRASH_KEY = "orders";
const ORDER_STATUSES = ["PENDING", "PREPARING", "SERVED", "PAID", "CANCELLED"];
const inputCls =
    "w-full rounded-xl border border-gray-300 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-800 focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition";

export default function OrderAdminPage() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [trashItems, setTrashItems] = useState(() => getTrashItems(TRASH_KEY));
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusValue, setStatusValue] = useState("PENDING");
    const [updating, setUpdating] = useState(false);
    const [trashOpen, setTrashOpen] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const showFeedback = (type, text) => {
        setFeedback({ type, text });
        setTimeout(() => setFeedback(null), 3500);
    };

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await orderService.getAll();
            setOrders(filterOutTrashed(TRASH_KEY, data));
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể tải danh sách đơn hàng").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleViewDetail = async (id) => {
        try {
            const detail = await orderService.getById(id);
            setSelectedOrder(detail);
            setStatusValue(detail.status || "PENDING");
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể tải chi tiết đơn hàng").message);
        }
    };

    const handleUpdateStatus = async (e) => {
        e.preventDefault();
        if (!selectedOrder) return;
        try {
            setUpdating(true);
            await orderService.update(selectedOrder.id, { status: statusValue });
            showFeedback("success", "Cập nhật trạng thái đơn hàng thành công");
            setSelectedOrder(null);
            await fetchOrders();
        } catch (error) {
            showFeedback("error", extractApiError(error, "Cập nhật trạng thái thất bại").message);
        } finally {
            setUpdating(false);
        }
    };

    const handleSoftDelete = (ord) => {
        if (!window.confirm(`Chuyển đơn "${ord.orderCode || `#${ord.id}`}" vào thùng rác?`)) return;
        setTrashItems(moveToTrash(TRASH_KEY, ord));
        setOrders((prev) => prev.filter((o) => o.id !== ord.id));
        if (selectedOrder?.id === ord.id) setSelectedOrder(null);
        showFeedback("success", "Đã chuyển đơn hàng vào thùng rác");
    };

    const handleRestore = (ord) => {
        setTrashItems(restoreFromTrash(TRASH_KEY, ord.id));
        fetchOrders();
        showFeedback("success", `Đã khôi phục đơn ${ord.orderCode || `#${ord.id}`}`);
    };

    const handlePermanentDelete = async (ord) => {
        if (!window.confirm(`Xóa vĩnh viễn đơn "${ord.orderCode || `#${ord.id}`}"?`)) return;
        try {
            await orderService.remove(ord.id);
            setTrashItems(restoreFromTrash(TRASH_KEY, ord.id));
            showFeedback("success", "Đã xóa vĩnh viễn đơn hàng");
        } catch (error) {
            showFeedback("error", extractApiError(error, "Không thể xóa vĩnh viễn đơn hàng").message);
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
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý Đơn hàng</h1>
                    <p className="text-sm text-gray-500 mt-1">Theo dõi đơn gọi món, cập nhật trạng thái và chuyển thanh toán</p>
                </div>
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
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">Đang tải dữ liệu...</div>
                ) : orders.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Chưa có đơn hàng nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F9FAFB] text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                    <th className="px-5 py-3.5">Mã đơn</th>
                                    <th className="px-5 py-3.5">Khách / Loại</th>
                                    <th className="px-5 py-3.5">Tổng tiền</th>
                                    <th className="px-5 py-3.5">Trạng thái</th>
                                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {orders.map((ord) => (
                                    <tr key={ord.id} className="hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5 font-semibold text-gray-900">{ord.orderCode || `#${ord.id}`}</td>
                                        <td className="px-5 py-3.5 text-gray-600">{ord.customerName || ord.orderType || "Tại quầy"}</td>
                                        <td className="px-5 py-3.5 font-semibold text-[#6F4E37]">
                                            {Number(ord.totalAmount).toLocaleString("vi-VN")} đ
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                                    ord.status === "PAID"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : ord.status === "CANCELLED"
                                                        ? "bg-red-50 text-red-700"
                                                        : "bg-amber-50 text-amber-800"
                                                }`}
                                            >
                                                {ord.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewDetail(ord.id)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FDF3E7] text-[#B45309] border border-[#FDE68A] text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                    Chi tiết
                                                </button>
                                                {ord.status !== "PAID" && ord.status !== "CANCELLED" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/admin/payments?orderId=${ord.id}`)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                                                    >
                                                        <CreditCard size={13} />
                                                        Thanh toán
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => handleSoftDelete(ord)}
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
                open={Boolean(selectedOrder)}
                title={`Chi tiết đơn: ${selectedOrder?.orderCode || `#${selectedOrder?.id}`}`}
                onClose={() => setSelectedOrder(null)}
            >
                {selectedOrder && (
                    <form onSubmit={handleUpdateStatus} className="space-y-4">
                        <div className="bg-gray-50 rounded-xl p-3.5 text-sm space-y-1">
                            <div>
                                Tổng tiền:{" "}
                                <strong className="text-[#6F4E37]">
                                    {Number(selectedOrder.totalAmount).toLocaleString("vi-VN")} đ
                                </strong>
                            </div>
                            {selectedOrder.items && (
                                <div className="text-xs text-gray-500">
                                    Số món: {selectedOrder.items.length}
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Trạng thái đơn</label>
                            <select
                                value={statusValue}
                                onChange={(e) => setStatusValue(e.target.value)}
                                className={inputCls}
                            >
                                {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                        {st}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                            >
                                Đóng
                            </button>
                            <button
                                type="submit"
                                disabled={updating}
                                className="px-4 py-2 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                {updating ? "Đang cập nhật..." : "Cập nhật"}
                            </button>
                        </div>
                    </form>
                )}
            </AdminModal>

            <TrashModal
                open={trashOpen}
                onClose={() => setTrashOpen(false)}
                title="Thùng rác Đơn hàng"
                items={trashItems}
                renderLabel={(o) => `${o.orderCode || `#${o.id}`} - ${Number(o.totalAmount).toLocaleString("vi-VN")} đ`}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
            />
        </div>
    );
}
