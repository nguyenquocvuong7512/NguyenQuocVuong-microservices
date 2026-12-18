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

// Kết nối Payment Service (Port 8084)
export const paymentApi = axios.create({
    baseURL: import.meta.env.VITE_PAYMENT_API_URL || "http://localhost:8084",
    timeout: 10000,
});

// Kết nối Customer Service (Port 8085)
export const customerApi = axios.create({
    baseURL: import.meta.env.VITE_CUSTOMER_API_URL || "http://localhost:8085",
    timeout: 10000,
});
