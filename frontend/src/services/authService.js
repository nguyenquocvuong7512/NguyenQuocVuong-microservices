const STORAGE_KEY = "cafe_mock_user";

export const mockUsers = {
    admin: {
        id: 1,
        name: "Nguyễn Quốc Vương",
        role: "Admin",
        email: "admin@cafe.local",
    },
    staff: {
        id: 2,
        name: "Nhân viên Quầy",
        role: "Staff",
        email: "staff@cafe.local",
    },
};

export const mockUser = mockUsers.admin;

export function getCurrentUser() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return JSON.parse(raw);
        }
    } catch {
        // ignore storage errors
    }
    return mockUser;
}

export function setCurrentUserRole(roleKey) {
    const user = mockUsers[roleKey] || mockUser;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
        // ignore storage errors
    }
    return user;
}
