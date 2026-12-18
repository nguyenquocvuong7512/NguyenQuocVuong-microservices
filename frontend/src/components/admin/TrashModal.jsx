import { RotateCcw, Trash2, X } from "lucide-react";

export default function TrashModal({
    open,
    onClose,
    title = "Thùng rác",
    items = [],
    renderLabel,
    onRestore,
    onPermanentDelete,
}) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-2xl p-6 shadow-xl max-h-[85vh] flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Trash2 size={18} className="text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-900">
                            {title} ({items.length})
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="overflow-y-auto flex-1 divide-y divide-gray-100">
                    {items.length === 0 ? (
                        <div className="py-12 text-center text-sm text-gray-500">
                            Thùng rác đang trống.
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-gray-900 truncate">
                                        {renderLabel ? renderLabel(item) : `#${item.id}`}
                                    </div>
                                    {item.deletedAt && (
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            Đã xóa tạm: {new Date(item.deletedAt).toLocaleString("vi-VN")}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => onRestore(item)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-xs font-semibold hover:bg-emerald-100 transition cursor-pointer"
                                    >
                                        <RotateCcw size={13} />
                                        Khôi phục
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onPermanentDelete(item)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] text-xs font-semibold hover:bg-red-100 transition cursor-pointer"
                                    >
                                        <Trash2 size={13} />
                                        Xóa vĩnh viễn
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
