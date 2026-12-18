package com.example.CustomerService.service;

import com.example.CustomerService.dto.CustomerRequest;
import com.example.CustomerService.dto.CustomerResponse;
import com.example.CustomerService.entity.Customer;
import com.example.CustomerService.exception.ResourceNotFoundException;
import com.example.CustomerService.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getCustomers(String keyword) {
        List<Customer> customers;
        if (keyword != null && !keyword.isBlank()) {
            String trimmed = keyword.trim();
            customers = customerRepository.findByFullNameContainingIgnoreCaseOrPhoneContaining(trimmed, trimmed);
        } else {
            customers = customerRepository.findAll();
        }
        return customers.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng ID: " + id));
        return toResponse(customer);
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerByPhone(String phone) {
        Customer customer = customerRepository.findByPhone(phone.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng SĐT: " + phone));
        return toResponse(customer);
    }

    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        String phone = request.getPhone().trim();
        if (customerRepository.existsByPhone(phone)) {
            throw new IllegalStateException("Số điện thoại đã được đăng ký: " + phone);
        }

        Customer customer = new Customer();
        customer.setFullName(request.getFullName().trim());
        customer.setPhone(phone);
        customer.setPoints(0);

        return toResponse(customerRepository.save(customer));
    }

    @Transactional
    public CustomerResponse updateCustomer(Long id, CustomerRequest request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng ID: " + id));

        String phone = request.getPhone().trim();
        if (customerRepository.existsByPhoneAndIdNot(phone, id)) {
            throw new IllegalStateException("Số điện thoại đã được sử dụng bởi khách hàng khác: " + phone);
        }

        customer.setFullName(request.getFullName().trim());
        customer.setPhone(phone);

        return toResponse(customerRepository.save(customer));
    }

    private CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getFullName(),
                customer.getPhone(),
                customer.getPoints(),
                customer.getCreatedAt()
        );
    }
}
