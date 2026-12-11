export function extractApiError(error, fallbackMessage = "Đã xảy ra lỗi") {
    const data = error?.response?.data;
    if (!data) {
        return { message: fallbackMessage, fieldErrors: {} };
    }
    return {
        message: data.message || fallbackMessage,
        fieldErrors: data.errors || {},
    };
}
