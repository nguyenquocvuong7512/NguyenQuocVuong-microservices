import { useEffect, useState } from "react";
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

        // Lưu ý: Kiểm tra lại tên field trong OrderItemRequest.java của bạn (menuItemId hay productId)
        const orderData = {
            items: cart.map((item) => ({
                menuItemId: item.id, // Đổi thành productId nếu DTO Backend của bạn đặt tên là productId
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
        <div style={{ display: "flex", gap: "24px", padding: "24px", fontFamily: "sans-serif" }}>
            {/* Cột trái: Danh sách món */}
            <div style={{ flex: 2 }}>
                <h2>Thực đơn Quán Nước</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
                    {menuItems.map((item) => (
                        <div key={item.id} style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px" }}>
                            <h4>{item.name}</h4>
                            <p style={{ color: "#d32f2f", fontWeight: "bold" }}>
                                {Number(item.price).toLocaleString("vi-VN")} ₫
                            </p>
                            <button
                                onClick={() => handleAddToCart(item)}
                                style={{ width: "100%", padding: "8px", background: "#1976d2", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                            >
                                + Thêm vào giỏ
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Cột phải: Giỏ hàng & Đặt món */}
            <div style={{ flex: 1, border: "1px solid #ddd", borderRadius: "8px", padding: "16px", height: "fit-content" }}>
                <h3>Phiếu gọi món ({cart.length})</h3>
                {cart.length === 0 ? (
                    <p>Chưa có món nào được chọn.</p>
                ) : (
                    <>
                        {cart.map((item) => (
                            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", borderBottom: "1px solid #eee", paddingBottom: "8px" }}>
                                <div>
                                    <strong>{item.name}</strong>
                                    <div style={{ color: "#d32f2f" }}>{Number(item.price).toLocaleString("vi-VN")} ₫</div>
                                </div>
                                <div>
                                    <button onClick={() => handleUpdateQuantity(item.id, -1)}>-</button>
                                    <span style={{ margin: "0 8px" }}>{item.quantity}</span>
                                    <button onClick={() => handleUpdateQuantity(item.id, 1)}>+</button>
                                </div>
                            </div>
                        ))}
                        <h4>Tổng tiền: {totalAmount.toLocaleString("vi-VN")} ₫</h4>
                        <button
                            onClick={handleCreateOrder}
                            disabled={loading}
                            style={{ width: "100%", padding: "12px", background: "#2e7d32", color: "#fff", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                        >
                            {loading ? "Đang xử lý..." : "Đặt món ngay"}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}