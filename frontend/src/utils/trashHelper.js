const PREFIX = "cafe_trash_";

export function getTrashItems(key) {
    try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function saveTrashItems(key, items) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(items));
    } catch {
        // ignore storage errors
    }
}

export function moveToTrash(key, item) {
    const current = getTrashItems(key);
    if (!current.some((x) => x.id === item.id)) {
        const updated = [{ ...item, deletedAt: new Date().toISOString() }, ...current];
        saveTrashItems(key, updated);
        return updated;
    }
    return current;
}

export function restoreFromTrash(key, id) {
    const current = getTrashItems(key);
    const updated = current.filter((x) => x.id !== id);
    saveTrashItems(key, updated);
    return updated;
}

export function filterOutTrashed(key, list) {
    const trashedIds = new Set(getTrashItems(key).map((x) => x.id));
    return (Array.isArray(list) ? list : []).filter((item) => !trashedIds.has(item.id));
}
