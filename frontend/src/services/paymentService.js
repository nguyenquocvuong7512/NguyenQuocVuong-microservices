import { paymentApi } from "./api";

export const paymentService = {
    getAll: async () => {
        const res = await paymentApi.get("/api/payments");
        return res.data;
    },
    getByOrderId: async (orderId) => {
        const res = await paymentApi.get(`/api/payments/order/${orderId}`);
        return res.data;
    },
    getRevenue: async () => {
        const res = await paymentApi.get("/api/payments/revenue");
        return res.data;
    },
    create: async (payload) => {
        const res = await paymentApi.post("/api/payments", payload);
        return res.data;
    },
};
