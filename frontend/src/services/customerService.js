import { customerApi } from "./api";

export const customerService = {
    getAll: async (keyword = "") => {
        const params = keyword.trim() ? { keyword: keyword.trim() } : {};
        const res = await customerApi.get("/api/customers", { params });
        return res.data;
    },
    getByPhone: async (phone) => {
        const res = await customerApi.get(`/api/customers/phone/${encodeURIComponent(phone)}`);
        return res.data;
    },
    create: async (payload) => {
        const res = await customerApi.post("/api/customers", payload);
        return res.data;
    },
    update: async (id, payload) => {
        const res = await customerApi.put(`/api/customers/${id}`, payload);
        return res.data;
    },
};
