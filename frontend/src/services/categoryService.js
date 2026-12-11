import { menuApi } from "./api";

export const categoryService = {
    getAll: async () => {
        const response = await menuApi.get("/categories");
        return response.data;
    },
    getById: async (id) => {
        const response = await menuApi.get(`/categories/${id}`);
        return response.data;
    },
    create: async (data) => {
        const response = await menuApi.post("/categories", data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await menuApi.put(`/categories/${id}`, data);
        return response.data;
    },
    remove: async (id) => {
        await menuApi.delete(`/categories/${id}`);
    },
};
