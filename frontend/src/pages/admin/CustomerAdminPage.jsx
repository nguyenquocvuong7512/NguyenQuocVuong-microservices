import { useEffect, useState } from "react";
import { Users, Search, Plus, Pencil, CheckCircle2, AlertCircle, X } from "lucide-react";
import { customerService } from "../../services/customerService";
import { extractApiError } from "../../utils/errorHelper";

export default function CustomerAdminPage() {
    const [customers, setCustomers] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [formError, setFormError] = useState("");
    const [toast, setToast] = useState(null);

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 3500);
    };

    const loadCustomers = async (search = keyword) => {
        setLoading(true);
        try {
            const data = await customerService.getAll(search);
            setCustomers(Array.isArray(data) ? data : []);
        } catch (err) {
            showToast("error", extractApiError(err, "Không thể tải danh sách khách hàng").message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers("");
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        loadCustomers(keyword);
    };

    const openCreateModal = () => {
        setEditingCustomer(null);
        setFullName("");
        setPhone("");
        setFormError("");
        setModalOpen(true);
    };

    const openEditModal = (customer) => {
        setEditingCustomer(customer);
        setFullName(customer.fullName || customer.name || "");
        setPhone(customer.phone || "");
        setFormError("");
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        if (!fullName.trim()) {
            setFormError("Vui lòng nhập họ tên khách hàng");
            return;
        }
        if (!/^[0-9]{9,11}$/.test(phone.trim())) {
            setFormError("Số điện thoại phải gồm 9-11 chữ số");
            return;
        }

        setSubmitting(true);
        try {
            const payload = { fullName: fullName.trim(), phone: phone.trim() };
            if (editingCustomer) {
                await customerService.update(editingCustomer.id, payload);
                showToast("success", "Cập nhật khách hàng thành công");
            } else {
                await customerService.create(payload);
                showToast("success", "Thêm khách hàng mới thành công");
            }
            setModalOpen(false);
            await loadCustomers(keyword);
        } catch (err) {
            setFormError(extractApiError(err, "Không thể lưu thông tin khách hàng (kiểm tra trùng SĐT)").message);
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dt) => {
        if (!dt) return "-";
        return new Date(dt).toLocaleDateString("vi-VN");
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
                    <h1 className="text-2xl font-bold text-gray-900">Khách hàng & Tích điểm</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Quản lý thông tin thành viên và theo dõi điểm tích lũy sau thanh toán
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#8B5A2B] hover:bg-[#744820] text-white text-sm font-semibold transition cursor-pointer"
                >
                    <Plus size={16} />
                    Thêm khách hàng
                </button>
            </div>

            {/* Search & Stats Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-3xl border border-gray-200 p-5 flex items-center gap-4 shadow-xs">
                    <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                        <Users size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-medium text-gray-500">Tổng khách hàng</div>
                        <div className="text-2xl font-bold text-gray-900">{customers.length}</div>
                    </div>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="md:col-span-2 bg-white rounded-3xl border border-gray-200 p-4 flex items-center gap-3 shadow-xs"
                >
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Tìm theo họ tên hoặc số điện thoại..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition cursor-pointer"
                    >
                        Tìm kiếm
                    </button>
                </form>
            </div>

            {/* Customer Table */}
            <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">Đang tải danh sách khách hàng...</div>
                ) : customers.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">Không tìm thấy khách hàng nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/70 text-xs font-semibold text-gray-500 uppercase">
                                    <th className="px-6 py-3.5">ID</th>
                                    <th className="px-6 py-3.5">Họ tên</th>
                                    <th className="px-6 py-3.5">Số điện thoại</th>
                                    <th className="px-6 py-3.5">Điểm tích lũy</th>
                                    <th className="px-6 py-3.5">Ngày tạo</th>
                                    <th className="px-6 py-3.5 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {customers.map((c) => (
                                    <tr key={c.id} className="hover:bg-gray-50/60">
                                        <td className="px-6 py-3.5 text-gray-500">#{c.id}</td>
                                        <td className="px-6 py-3.5 font-semibold text-gray-900">
                                            {c.fullName || c.name}
                                        </td>
                                        <td className="px-6 py-3.5 text-gray-700">{c.phone}</td>
                                        <td className="px-6 py-3.5">
                                            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">
                                                {c.points ?? 0} điểm
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-gray-500">{formatDate(c.createdAt)}</td>
                                        <td className="px-6 py-3.5 text-right">
                                            <button
                                                onClick={() => openEditModal(c)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                                            >
                                                <Pencil size={13} />
                                                Sửa
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal Add/Edit */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-gray-200 w-full max-w-md p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingCustomer ? "Cập nhật khách hàng" : "Thêm khách hàng mới"}
                            </h3>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {formError && (
                            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Họ và tên</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Ví dụ: Nguyễn Văn A"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Số điện thoại
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Ví dụ: 0901234567"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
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
                                    className="px-4 py-2 rounded-xl bg-[#8B5A2B] hover:bg-[#744820] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting ? "Đang lưu..." : "Lưu thông tin"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
