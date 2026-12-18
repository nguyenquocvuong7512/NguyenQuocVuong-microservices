import { useEffect, useState } from "react";
import { Coffee, ShoppingBag, Plus, Minus, Sparkles, CheckCircle2 } from "lucide-react";
import { menuService } from "../../services/menuService";
import { orderService } from "../../services/orderService";

export default function MenuListPage() {
    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);

    // 1. Lấy danh sách món từ Menu Service
    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const data = await menuService.getAll();
                setMenuItems(data);
            } catch (error) {
                console.error("Lỗi tải thực đơn:", error);
            }
        };
        fetchMenu();
    }, []);

    // 2. Thêm món vào giỏ / tăng số lượng
    const handleAddToCart = (item) => {
        setCart((prev) => {
            const existing = prev.find((i) => i.id === item.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    // 3. Cập nhật số lượng hoặc xóa khỏi giỏ
    const handleUpdateQuantity = (id, delta) => {
        setCart((prev) =>
            prev
                .map((item) =>
                    item.id === id ? { ...item, quantity: item.quantity + delta } : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    // 4. Tính tổng tiền tạm tính trên UI
    const totalAmount = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // 5. Gửi yêu cầu tạo đơn sang Order Service (Câu C)
    const handleCreateOrder = async () => {
        if (cart.length === 0) {
            alert("Vui lòng chọn ít nhất 1 món!");
            return;
        }

        const orderData = {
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
            style={{
                minHeight: "100vh",
                background: "#FAF7F2",
                color: "#2C221E",
                fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
                padding: "40px 24px",
            }}
        >
            <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(300px, 1fr)", gap: 32, alignItems: "start" }}>
                {/* Cột trái: Danh sách món */}
                <div>
                    <div style={{ marginBottom: 28 }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, background: "#EEF3EB", color: "#5A7D4C", fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
                            <Sparkles size={14} strokeWidth={1.8} />
                            <span>Pha chế thủ công mỗi ngày</span>
                        </div>
                        <h1
                            style={{
                                fontFamily: "'Playfair Display', Georgia, serif",
                                fontSize: 36,
                                fontWeight: 700,
                                margin: "0 0 8px",
                                color: "#2C221E",
                                letterSpacing: "-0.02em",
                            }}
                        >
                            Thực đơn Quán Nước
                        </h1>
                        <p style={{ margin: 0, color: "#6F5E57", fontSize: 15 }}>
                            Chọn món yêu thích của bạn và gửi phiếu gọi món trực tiếp tới quầy.
                        </p>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
                        {menuItems.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    background: "#FFFFFF",
                                    border: "1px solid #EFE9E1",
                                    borderRadius: 16,
                                    padding: 20,
                                    boxShadow: "0 2px 8px rgba(44, 34, 30, 0.04)",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    gap: 14,
                                }}
                            >
                                <div>
                                    <div style={{ width: 38, height: 38, borderRadius: 12, background: "#FAF7F2", color: "#6F4E37", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                                        <Coffee size={18} strokeWidth={1.7} />
                                    </div>
                                    <h4 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 600, color: "#2C221E" }}>
                                        {item.name}
                                    </h4>
                                    <p style={{ margin: 0, color: "#C68B59", fontWeight: 700, fontSize: 15 }}>
                                        {Number(item.price).toLocaleString("vi-VN")} ₫
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleAddToCart(item)}
                                    style={{
                                        width: "100%",
                                        padding: "10px 14px",
                                        background: "#6F4E37",
                                        color: "#FFFFFF",
                                        border: "none",
                                        borderRadius: 12,
                                        cursor: "pointer",
                                        fontWeight: 600,
                                        fontSize: 14,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: 6,
                                    }}
                                >
                                    <Plus size={16} strokeWidth={1.8} />
                                    <span>Thêm vào giỏ</span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cột phải: Giỏ hàng & Đặt món */}
                <div
                    style={{
                        background: "#FFFFFF",
                        border: "1px solid #EFE9E1",
                        borderRadius: 18,
                        padding: 24,
                        boxShadow: "0 4px 16px rgba(44, 34, 30, 0.05)",
                        position: "sticky",
                        top: 24,
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, paddingBottom: 14, borderBottom: "1px solid #F3ECE4" }}>
                        <ShoppingBag size={20} strokeWidth={1.8} color="#6F4E37" />
                        <h3 style={{ margin: 0, fontFamily: "'Playfair Display', Georgia, serif", fontSize: 20, color: "#2C221E" }}>
                            Phiếu gọi món ({cart.length})
                        </h3>
                    </div>

                    {cart.length === 0 ? (
                        <p style={{ color: "#8C7B75", fontSize: 14, textAlign: "center", padding: "24px 0" }}>
                            Chưa có món nào được chọn.
                        </p>
                    ) : (
                        <>
                            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                                {cart.map((item) => (
                                    <div
                                        key={item.id}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            paddingBottom: 12,
                                            borderBottom: "1px solid #F5F0EA",
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: 14, color: "#2C221E" }}>{item.name}</div>
                                            <div style={{ color: "#C68B59", fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                                                {Number(item.price).toLocaleString("vi-VN")} ₫
                                            </div>
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, -1)}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: 8,
                                                    border: "1px solid #E5DDD5",
                                                    background: "#FAF7F2",
                                                    color: "#2C221E",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600, fontSize: 14 }}>
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, 1)}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: 8,
                                                    border: "1px solid #E5DDD5",
                                                    background: "#FAF7F2",
                                                    color: "#2C221E",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, marginBottom: 16 }}>
                                <span style={{ fontSize: 14, color: "#6F5E57", fontWeight: 500 }}>Tổng cộng</span>
                                <span style={{ fontSize: 20, fontWeight: 700, color: "#2C221E" }}>
                                    {totalAmount.toLocaleString("vi-VN")} ₫
                                </span>
                            </div>

                            <button
                                onClick={handleCreateOrder}
                                disabled={loading}
                                style={{
                                    width: "100%",
                                    padding: "12px 16px",
                                    background: "#5A7D4C",
                                    color: "#FFFFFF",
                                    border: "none",
                                    borderRadius: 12,
                                    fontWeight: 600,
                                    fontSize: 15,
                                    cursor: loading ? "not-allowed" : "pointer",
                                    opacity: loading ? 0.7 : 1,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 8,
                                }}
                            >
                                <CheckCircle2 size={18} strokeWidth={1.8} />
                                <span>{loading ? "Đang gửi đơn..." : "Xác nhận Đặt món"}</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
