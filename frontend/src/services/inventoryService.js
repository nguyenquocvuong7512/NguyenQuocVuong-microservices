import { inventoryApi } from "./api";

export const inventoryService = {
    getAll: () => inventoryApi.get("/inventory"),
    getById: (id) => inventoryApi.get(`/inventory/${id}`),
    upsert: (data) => inventoryApi.post("/inventory", data),
    update: (id, data) => inventoryApi.put(`/inventory/${id}`, data),
    remove: (id) => inventoryApi.delete(`/inventory/${id}`),
};
