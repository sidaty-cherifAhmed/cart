package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.CustomerRequest;
import com.carlot.car_lot.dto.CustomerSearchCriteria;
import com.carlot.car_lot.dto.DocumentFile;
import com.carlot.car_lot.entity.Customer;
import com.carlot.car_lot.enums.DocumentType;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ConflictException;
import com.carlot.car_lot.exception.DuplicateResourceException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.CustomerRepository;
import com.carlot.car_lot.repository.CustomerSpecification;
import com.carlot.car_lot.repository.RentalRepository;
import com.carlot.car_lot.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import static com.carlot.car_lot.utility.TextUtils.blankToNull;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS = Set.of("createdAt", "fullName");

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final RentalRepository rentalRepository;
    private final FileStorageService fileStorageService;

    /** Adds a new customer. Phone and national ID must not belong to another customer. */
    public Customer create(CustomerRequest request) {
        String phone = request.phone().trim();
        String nationalId = blankToNull(request.nationalId());

        if (customerRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("A customer with this phone already exists");
        }
        if (nationalId != null && customerRepository.existsByNationalId(nationalId)) {
            throw new DuplicateResourceException("A customer with this national ID already exists");
        }

        Customer customer = new Customer();
        applyRequest(customer, request);

        try {
            return customerRepository.saveAndFlush(customer);
        } catch (DataIntegrityViolationException e) {
            // Two requests with the same phone/ID can both pass the checks above at the same moment;
            // the database unique constraints stop the second one, and we report it as a normal 409.
            throw new DuplicateResourceException("A customer with this phone or national ID already exists");
        }
    }

    /**
     * Updates a customer's details (full replacement; blacklist data is not touched).
     * A phone or national ID is a duplicate only if ANOTHER customer already uses it.
     */
    public Customer update(Long id, CustomerRequest request) {
        Customer customer = getById(id);

        String phone = request.phone().trim();
        String nationalId = blankToNull(request.nationalId());

        if (!phone.equals(customer.getPhone()) && customerRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("A customer with this phone already exists");
        }
        if (nationalId != null && !nationalId.equals(customer.getNationalId())
                && customerRepository.existsByNationalId(nationalId)) {
            throw new DuplicateResourceException("A customer with this national ID already exists");
        }

        applyRequest(customer, request);

        try {
            return customerRepository.saveAndFlush(customer);
        } catch (DataIntegrityViolationException e) {
            // Same race as in create: the database unique constraints are the last line of defence.
            throw new DuplicateResourceException("A customer with this phone or national ID already exists");
        }
    }

    /**
     * Saves a customer's ID or license photo. A new upload replaces the old one, and the old file is deleted.
     * The columns idPhotoUrl / licensePhotoUrl hold only the stored file NAME (the file is in the private folder).
     */
    public Customer saveDocument(Long id, DocumentType type, MultipartFile file) {
        Customer customer = getById(id);

        String oldName = getDocumentName(customer, type);
        String newName = fileStorageService.storePrivate(file);   // validates the image and saves it

        setDocumentName(customer, type, newName);
        try {
            customerRepository.save(customer);
        } catch (RuntimeException e) {
            fileStorageService.deletePrivate(newName);   // do not leave an orphan file if the database save fails
            throw e;
        }

        fileStorageService.deletePrivate(oldName);   // only after the new one is safely recorded
        return customer;
    }

    /** Opens a customer's ID or license photo for viewing; 404 if the customer has no such document. */
    public DocumentFile getDocument(Long id, DocumentType type) {
        Customer customer = getById(id);

        String name = getDocumentName(customer, type);
        if (name == null) {
            throw new ResourceNotFoundException("This customer has no " + type.getPath() + " document");
        }

        return new DocumentFile(fileStorageService.loadPrivate(name), fileStorageService.mediaTypeOf(name));
    }

    /** Deletes a customer's ID or license photo (the database reference and the file); 404 if there is none. */
    public Customer deleteDocument(Long id, DocumentType type) {
        Customer customer = getById(id);

        String name = getDocumentName(customer, type);
        if (name == null) {
            throw new ResourceNotFoundException("This customer has no " + type.getPath() + " document");
        }

        setDocumentName(customer, type, null);
        customerRepository.save(customer);

        fileStorageService.deletePrivate(name);   // only after the database no longer points to it
        return customer;
    }

    /** The stored file name of one document, or null if the customer has none. */
    private String getDocumentName(Customer customer, DocumentType type) {
        return type == DocumentType.ID ? customer.getIdPhotoUrl() : customer.getLicensePhotoUrl();
    }

    private void setDocumentName(Customer customer, DocumentType type, String name) {
        if (type == DocumentType.ID) {
            customer.setIdPhotoUrl(name);
        } else {
            customer.setLicensePhotoUrl(name);
        }
    }

    /**
     * Permanently deletes a customer.
     * Also deletes the customer's ID and license photo files.
     * Refused (409) if the customer has any sale or rental, because that history must be kept.
     * (Payments hang off sales and rentals, so checking those two is enough.)
     */
    public void delete(Long id) {
        Customer customer = getById(id);

        if (saleRepository.existsByCustomerId(id) || rentalRepository.existsByCustomerId(id)) {
            throw new ConflictException(
                    "This customer has sales or rentals and cannot be deleted. Blacklist the customer instead.");
        }

        String idPhoto = customer.getIdPhotoUrl();
        String licensePhoto = customer.getLicensePhotoUrl();

        customerRepository.delete(customer);

        // Remove the personal documents from disk too, only after the customer row is gone.
        fileStorageService.deletePrivate(idPhoto);
        fileStorageService.deletePrivate(licensePhoto);
    }

    /**
     * Adds a customer to the blacklist (reason required) or removes them (reason is cleared).
     * NOTE: this only records the state. Refusing blacklisted customers must be enforced
     * when the rental and sale flows are built.
     */
    public Customer setBlacklist(Long id, boolean blacklisted, String reason) {
        Customer customer = getById(id);

        if (blacklisted) {
            if (reason == null || reason.isBlank()) {
                throw new BadRequestException("A reason is required to blacklist a customer");
            }
            customer.setBlacklisted(true);
            customer.setBlacklistReason(reason.trim());
        } else {
            customer.setBlacklisted(false);
            customer.setBlacklistReason(null);
        }

        return customerRepository.save(customer);
    }

    /** Copies the request fields onto the customer; shared by create and update. */
    private void applyRequest(Customer customer, CustomerRequest request) {
        customer.setFullName(request.fullName().trim());
        customer.setPhone(request.phone().trim());
        customer.setNationalId(blankToNull(request.nationalId()));
        customer.setLicenseNumber(blankToNull(request.licenseNumber()));
        customer.setNotes(request.notes());
    }

    /** Finds a customer by id; throws ResourceNotFoundException (404) if it does not exist. */
    public Customer getById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
    }

    /**
     * Searches customers with optional filters, one page at a time.
     * Sorting is limited to a fixed list of fields so the client cannot sort by arbitrary columns.
     */
    public Page<Customer> search(CustomerSearchCriteria c, int page, int size,
                                 String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }

        Specification<Customer> spec = Specification
                .where(CustomerSpecification.textMatches(c.q()))
                .and(CustomerSpecification.nameContains(c.name()))
                .and(CustomerSpecification.phoneContains(c.phone()))
                .and(CustomerSpecification.nationalIdContains(c.nationalId()))
                .and(CustomerSpecification.isBlacklisted(c.blacklisted()));

        // The id is a second sort key so customers with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return customerRepository.findAll(spec, PageRequest.of(page, size, sort));
    }
}
