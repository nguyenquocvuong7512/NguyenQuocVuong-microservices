import { menuApi } from "./api";

export const menuService = {
    getAll: async () => {
        const response = await menuApi.get("/menu-items");
        return response.data;
    },
    getById: async (id) => {
        const response = await menuApi.get(`/menu-items/${id}`);
        return response.data;
    },
};