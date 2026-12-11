package com.example.OrderService.dto;

import jakarta.validation.constraints.Size;

public record OrderUpdateRequest(
        @Size(max = 20, message = "Trạng thái tối đa 20 ký tự")
        String status,

        @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
        String note,

        @Size(max = 20, message = "Loại đơn tối đa 20 ký tự")
        String orderType,

        @Size(max = 100, message = "Tên khách hàng tối đa 100 ký tự")
        String customerName
) {}
