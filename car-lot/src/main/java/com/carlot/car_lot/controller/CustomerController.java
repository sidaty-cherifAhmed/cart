package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.BlacklistRequest;
import com.carlot.car_lot.dto.CustomerRequest;
import com.carlot.car_lot.dto.CustomerResponse;
import com.carlot.car_lot.dto.CustomerSearchCriteria;
import com.carlot.car_lot.dto.DocumentFile;
import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.enums.DocumentType;
import com.carlot.car_lot.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Sort;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    /** Adds a new customer. Role rules are decided later; any logged-in user may call this. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerResponse create(@Valid @RequestBody CustomerRequest request) {
        return CustomerResponse.from(customerService.create(request));
    }

    /**
     * Updates a customer (full replacement: send every field, optional ones you leave out are cleared).
     * Role rules are decided later; any logged-in user may call this.
     */
    @PutMapping("/{id}")
    public CustomerResponse update(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        return CustomerResponse.from(customerService.update(id, request));
    }

    /**
     * Uploads (or replaces) a customer's ID or license photo. {type} is "id" or "license".
     * Send a multipart form with a field named "file". Role rules are decided later (strong candidate for owner only).
     */
    @PutMapping("/{id}/documents/{type}")
    public CustomerResponse uploadDocument(@PathVariable Long id,
                                           @PathVariable String type,
                                           @RequestParam("file") MultipartFile file) {
        return CustomerResponse.from(customerService.saveDocument(id, DocumentType.fromPath(type), file));
    }

    /**
     * Shows a customer's ID or license photo. Requires a valid token, so the browser must fetch it with the
     * Authorization header (an <img> tag cannot). The response is marked "no-store" so it is not kept in caches.
     */
    @GetMapping("/{id}/documents/{type}")
    public ResponseEntity<Resource> viewDocument(@PathVariable Long id, @PathVariable String type) {
        DocumentFile file = customerService.getDocument(id, DocumentType.fromPath(type));
        return ResponseEntity.ok()
                .contentType(file.mediaType())
                .cacheControl(CacheControl.noStore())
                .body(file.resource());
    }

    /** Deletes a customer's ID or license photo. Role rules are decided later (strong candidate for owner only). */
    @DeleteMapping("/{id}/documents/{type}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDocument(@PathVariable Long id, @PathVariable String type) {
        customerService.deleteDocument(id, DocumentType.fromPath(type));
    }

    /** Permanently deletes a customer. Role rules are decided later (a good candidate for owner only). */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        customerService.delete(id);
    }

    /**
     * Adds a customer to the blacklist or removes them from it.
     * Body: {"blacklisted": true, "reason": "..."} or {"blacklisted": false}
     * Role rules are decided later (a good candidate for owner only).
     */
    @PatchMapping("/{id}/blacklist")
    public CustomerResponse setBlacklist(@PathVariable Long id, @Valid @RequestBody BlacklistRequest request) {
        return CustomerResponse.from(customerService.setBlacklist(id, request.blacklisted(), request.reason()));
    }

    /** Returns one customer by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public CustomerResponse getById(@PathVariable Long id) {
        return CustomerResponse.from(customerService.getById(id));
    }

    /**
     * Searches customers. All parameters are optional, for example:
     * /api/customers?q=2233&blacklisted=false&page=0&size=20&sortBy=fullName&direction=ASC
     * Role rules are decided later; any logged-in user may call this.
     */
    @GetMapping
    public PageResponse<CustomerResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String nationalId,
            @RequestParam(required = false) Boolean blacklisted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        CustomerSearchCriteria criteria = new CustomerSearchCriteria(q, name, phone, nationalId, blacklisted);
        return PageResponse.of(customerService.search(criteria, page, size, sortBy, direction),
                CustomerResponse::from);
    }
}
