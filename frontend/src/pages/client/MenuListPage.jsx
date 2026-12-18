import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Coffee, CupSoda, ShoppingBag, Plus, Minus, Sparkles, Shield, Search } from "lucide-react";
import { menuService } from "../../services/menuService";
import { orderService } from "../../services/orderService";

const FILTER_CATEGORIES = ["Tất cả", "Cà phê", "Trà sữa", "Trà trái cây", "Đá xay"];

export default function MenuListPage() {
    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("Tất cả");

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const data = await menuService.getAll();
                setMenuItems(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải thực đơn:", error);
            }
        };
        fetchMenu();
    }, []);

    const filteredItems = useMemo(() => {
        return menuItems.filter((item) => {
            const matchesSearch = (item.name || "").toLowerCase().includes(searchQuery.trim().toLowerCase());
            const catName = (item.categoryName || item.category?.name || "").toLowerCase();
            const matchesCat =
                activeCategory === "Tất cả" || catName.includes(activeCategory.toLowerCase());
            return matchesSearch && matchesCat;
        });
    }, [menuItems, searchQuery, activeCategory]);

    const addToCart = (item) => {
        setCart((prev) => {
            const existing = prev.find((c) => c.id === item.id);
            if (existing) {
                return prev.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const updateQuantity = (id, delta) => {
        setCart((prev) =>
            prev
                .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
                .filter((c) => c.quantity > 0)
        );
    };

    const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    const handleCreateOrder = async () => {
        if (cart.length === 0) {
            alert("Vui lòng chọn ít nhất 1 món!");
            return;
        }

        const orderData = {
            customerId: customerId.trim() ? Number(customerId.trim()) : null,
            items: cart.map((item) => ({
                menuItemId: item.id,
                quantity: Number(item.quantity),
            })),
        };

        try {
            setLoading(true);
            const result = await orderService.create(orderData);
            alert(`Đặt món thành công! Mã đơn: ${result.orderCode || result.id}`);
            setCart([]);
        } catch (error) {
            alert(error.response?.data?.message || "Không thể tạo phiếu gọi món!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen bg-[#FAF7F2] text-[#2C221E] px-4 sm:px-6 lg:px-8 py-8"
            style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="flex flex-wrap items-start justify-between gap-4 mb-8">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3EB] text-[#5A7D4C] text-xs font-semibold mb-3">
                            <Sparkles size={13} strokeWidth={1.8} />
                            <span>Pha chế thủ công mỗi ngày</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-bold text-[#2C221E] tracking-tight"
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                            Thực đơn Quán Nước
                        </h1>
                        <p className="text-sm sm:text-base text-[#6F5E57] mt-1.5">
                            Chọn món yêu thích của bạn và gửi phiếu gọi món trực tiếp tới quầy.
                        </p>
                    </div>

                    {/* // TODO: Xóa nút này sau khi hoàn thiện Auth */}
                    <Link
                        to="/admin"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EDE5D8] text-[#6F4E37] hover:bg-[#6F4E37] hover:text-white text-xs font-semibold shadow-sm transition"
                    >
                        <Shield size={14} strokeWidth={1.8} />
                        <span>Quản trị</span>
                    </Link>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Cột trái: Tìm kiếm, Lọc & Lưới món nước */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Search & Category Filter */}
                        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-[#EDE5D8] shadow-sm">
                            <div className="relative flex-1">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9C8B82]" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Tìm kiếm cà phê, trà sữa..."
                                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#EDE5D8] bg-[#FAF7F2]/60 text-sm text-[#2C221E] placeholder:text-[#9C8B82] focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition"
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {FILTER_CATEGORIES.map((cat) => {
                                    const active = activeCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setActiveCategory(cat)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                                active
                                                    ? "bg-[#6F4E37] text-white shadow-xs"
                                                    : "bg-[#FAF7F2] text-[#6F5E57] hover:bg-[#EFE9E1]"
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Menu Grid */}
                        {filteredItems.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-[#EDE5D8] p-12 text-center shadow-sm">
                                <Coffee size={32} className="mx-auto text-[#C68B59] mb-3" strokeWidth={1.5} />
                                <p className="text-sm text-[#6F5E57]">Không tìm thấy món nước phù hợp.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                {filteredItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col h-full bg-white rounded-xl border border-[#EDE5D8] p-4 shadow-sm hover:shadow-md transition"
                                    >
                                        {/* Thumbnail 4:3 */}
                                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-3.5 bg-gradient-to-br from-[#F5EDE2] to-[#E6D7C3] flex items-center justify-center">
                                            {item.imageUrl ? (
                                                <img
                                                    src={item.imageUrl}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <CupSoda size={38} strokeWidth={1.5} className="text-[#6F4E37]/70" />
                                            )}
                                            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[11px] font-semibold text-[#5A7D4C] border border-[#EDE5D8]">
                                                {item.categoryName || item.category?.name || "Đặc biệt"}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-bold text-[#2C221E] line-clamp-2 mb-1">
                                            {item.name}
                                        </h3>
                                        <p className="text-sm font-bold text-[#C68B59] mb-4">
                                            {Number(item.price).toLocaleString("vi-VN")} ₫
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => addToCart(item)}
                                            className="mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-xs font-semibold transition cursor-pointer"
                                        >
                                            <Plus size={14} strokeWidth={2} />
                                            Thêm vào giỏ
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Cột phải: Phiếu gọi món */}
                    <aside className="lg:sticky lg:top-6 bg-white rounded-2xl border border-[#EDE5D8] p-6 shadow-sm">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-[#EDE5D8]">
                            <div className="w-9 h-9 rounded-xl bg-[#FAF7F2] text-[#6F4E37] flex items-center justify-center">
                                <ShoppingBag size={18} strokeWidth={1.8} />
                            </div>
                            <div>
                                <h2
                                    className="text-lg font-bold text-[#2C221E]"
                                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                >
                                    Phiếu gọi món
                                </h2>
                                <p className="text-xs text-[#6F5E57]">{cart.length} món đã chọn</p>
                            </div>
                        </div>

                        {cart.length === 0 ? (
                            <div className="py-12 text-center">
                                <ShoppingBag size={36} strokeWidth={1.4} className="mx-auto text-[#D5C7B8] mb-3" />
                                <p className="text-sm text-[#6F5E57]">Giỏ hàng đang trống.</p>
                                <p className="text-xs text-[#9C8B82] mt-1">Hãy chọn món nước bên trái nhé!</p>
                            </div>
                        ) : (
                            <div className="mt-4 space-y-4">
                                <div className="divide-y divide-[#F3ECE3] max-h-72 overflow-y-auto pr-1">
                                    {cart.map((item) => (
                                        <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-[#2C221E] truncate">
                                                    {item.name}
                                                </div>
                                                <div className="text-xs text-[#C68B59] font-medium">
                                                    {Number(item.price).toLocaleString("vi-VN")} ₫
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.id, -1)}
                                                    className="w-7 h-7 rounded-lg border border-[#EDE5D8] flex items-center justify-center text-[#6F4E37] hover:bg-[#FAF7F2] cursor-pointer"
                                                >
                                                    <Minus size={13} />
                                                </button>
                                                <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.id, 1)}
                                                    className="w-7 h-7 rounded-lg border border-[#EDE5D8] flex items-center justify-center text-[#6F4E37] hover:bg-[#FAF7F2] cursor-pointer"
                                                >
                                                    <Plus size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-3 border-t border-[#EDE5D8]">
                                    <label className="block text-xs font-semibold text-[#6F5E57] mb-1.5">
                                        Mã khách hàng (tùy chọn - tích điểm)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={customerId}
                                        onChange={(e) => setCustomerId(e.target.value)}
                                        placeholder="Để trống nếu là khách vãng lai"
                                        className="w-full rounded-xl border border-[#EDE5D8] bg-[#FAF7F2]/60 px-3.5 py-2 text-sm text-[#2C221E] placeholder:text-[#9C8B82] focus:border-[#6F4E37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/15 transition"
                                    />
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <span className="text-sm font-medium text-[#6F5E57]">Tổng cộng</span>
                                    <span className="text-xl font-bold text-[#2C221E]">
                                        {totalAmount.toLocaleString("vi-VN")} ₫
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCreateOrder}
                                    disabled={loading}
                                    className="w-full py-3 px-4 rounded-xl bg-[#5A7D4C] hover:bg-[#4A683E] text-white text-sm font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
                                >
                                    {loading ? "Đang gửi..." : "Gửi phiếu gọi món"}
                                </button>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
}
