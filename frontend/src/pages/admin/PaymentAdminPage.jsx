import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CreditCard, DollarSign, RefreshCw, CheckCircle2, AlertCircle, Receipt } from "lucide-react";
import { paymentService } from "../../services/paymentService";
import { orderService } from "../../services/orderService";
import { extractApiError } from "../../utils/errorHelper";

const PAYMENT_METHODS = [
    { value: "CASH", label: "Tiền mặt (CASH)" },
    { value: "BANK_TRANSFER", label: "Chuyển khoản (BANK_TRANSFER)" },
    { value: "MOMO", label: "Ví MoMo (MOMO)" },
];

export default function PaymentAdminPage() {
    const [searchParams] = useSearchParams();
    const initialOrderId = searchParams.get("orderId") || "";

    const [payments, setPayments] = useState([]);
    const [unpaidOrders, setUnpaidOrders] = useState([]);
    const [revenue, setRevenue] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [orderId, setOrderId] = useState(initialOrderId);
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [toast, setToast] = useState(null);

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 3500);
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const [paymentList, revenueRes, orderList] = await Promise.all([
                paymentService.getAll(),
                paymentService.getRevenue(),
                orderService.getAll(),
            ]);
            setPayments(Array.isArray(paymentList) ? paymentList : []);
            const totalRev = typeof revenueRes === "number" ? revenueRes : revenueRes?.totalRevenue ?? 0;
            setRevenue(totalRev);
            const orders = Array.isArray(orderList) ? orderList : [];
            setUnpaidOrders(orders.filter((o) => o.status !== "PAID" && o.status !== "CANCELLED"));
        } catch (err) {
            showToast("error", extractApiError(err, "Không thể tải dữ liệu thanh toán").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (initialOrderId) {
            setOrderId(initialOrderId);
        }
    }, [initialOrderId]);

    const handlePay = async (e) => {
        e.preventDefault();
        if (!orderId) {
            showToast("error", "Vui lòng chọn hoặc nhập mã đơn hàng");
            return;
        }
        setSubmitting(true);
        try {
            await paymentService.create({
                orderId: Number(orderId),
                paymentMethod,
            });
            showToast("success", `Thanh toán đơn #${orderId} thành công! Đã kích hoạt cập nhật đơn & tích điểm.`);
            setOrderId("");
            await loadData();
        } catch (err) {
            showToast("error", extractApiError(err, "Thanh toán thất bại").message);
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (val) =>
        new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val || 0);

    const formatDateTime = (dt) => {
        if (!dt) return "-";
        return new Date(dt).toLocaleString("vi-VN");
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
                    <h1 className="text-2xl font-bold text-gray-900">Thanh toán & Doanh thu</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Quản lý hóa đơn thanh toán, doanh thu và kích hoạt tích điểm tự động qua RabbitMQ
                    </p>
                </div>
                <button
                    onClick={loadData}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Làm mới
                </button>
            </div>

            {/* Bento Grid Top */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Revenue Card */}
                <div className="bg-white rounded-3xl border border-gray-200 p-6 flex flex-col justify-between shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Tổng doanh thu</span>
                        <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-3xl font-bold text-gray-900">{formatCurrency(revenue)}</div>
                        <p className="text-xs text-gray-500 mt-1">Tổng từ {payments.length} hóa đơn đã thanh toán</p>
                    </div>
                </div>

                {/* Quick Payment Form */}
                <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200 p-6 shadow-xs">
                    <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                            <CreditCard size={18} />
                        </div>
                        <h2 className="text-base font-bold text-gray-900">Tạo thanh toán nhanh</h2>
                    </div>

                    <form onSubmit={handlePay} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                Đơn hàng chưa thanh toán
                            </label>
                            <select
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                            >
                                <option value="">-- Chọn đơn hàng --</option>
                                {unpaidOrders.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        #{o.id} ({o.orderCode || "ORD"}) - {formatCurrency(o.totalAmount)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                Phương thức thanh toán
                            </label>
                            <select
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                            >
                                {PAYMENT_METHODS.map((m) => (
                                    <option key={m.value} value={m.value}>
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full px-4 py-2.5 rounded-xl bg-[#8B5A2B] hover:bg-[#744820] text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
                        >
                            {submitting ? "Đang xử lý..." : "Xác nhận thanh toán"}
                        </button>
                    </form>
                </div>
            </div>

            {/* Payment History Table */}
            <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                    <Receipt size={18} className="text-gray-500" />
                    <h2 className="text-base font-bold text-gray-900">Lịch sử hóa đơn thanh toán</h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">Đang tải dữ liệu...</div>
                ) : payments.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Chưa có hóa đơn thanh toán nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/70 text-xs font-semibold text-gray-500 uppercase">
                                    <th className="px-6 py-3.5">Mã đơn</th>
                                    <th className="px-6 py-3.5">Khách hàng</th>
                                    <th className="px-6 py-3.5">Số tiền</th>
                                    <th className="px-6 py-3.5">Phương thức</th>
                                    <th className="px-6 py-3.5">Trạng thái</th>
                                    <th className="px-6 py-3.5">Thời gian</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {payments.map((p) => (
                                    <tr key={p.id} className="hover:bg-gray-50/60">
                                        <td className="px-6 py-3.5 font-semibold text-gray-900">#{p.orderId}</td>
                                        <td className="px-6 py-3.5 text-gray-600">
                                            {p.customerId ? `KH #${p.customerId}` : "Khách vãng lai"}
                                        </td>
                                        <td className="px-6 py-3.5 font-semibold text-emerald-700">
                                            {formatCurrency(p.amount)}
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-medium">
                                                {p.paymentMethod}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
                                                {p.status || "COMPLETED"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-gray-500">{formatDateTime(p.paidAt || p.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
