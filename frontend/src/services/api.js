import axios from "axios";

// Kết nối Menu Service (Port 8081)
export const menuApi = axios.create({
    baseURL: import.meta.env.VITE_MENU_API_URL,
    timeout: 10000,
});

// Kết nối Order Service (Port 8082)
export const orderApi = axios.create({
    baseURL: import.meta.env.VITE_ORDER_API_URL,
    timeout: 10000,
});

// Kết nối Inventory Service (Port 8083)
export const inventoryApi = axios.create({
    baseURL: import.meta.env.VITE_INVENTORY_API_URL || "http://localhost:8083/api",
    timeout: 10000,
});
