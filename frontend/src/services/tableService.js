import { orderApi } from "./api";

export const tableService = {
    getAll: async () => {
        const response = await orderApi.get("/tables");
        return response.data;
    },
    getById: async (id) => {
        const response = await orderApi.get(`/tables/${id}`);
        return response.data;
    },
    create: async (data) => {
        const response = await orderApi.post("/tables", data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await orderApi.put(`/tables/${id}`, data);
        return response.data;
    },
    remove: async (id) => {
        await orderApi.delete(`/tables/${id}`);
    },
};
