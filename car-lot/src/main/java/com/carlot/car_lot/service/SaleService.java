package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.SaleRequest;
import com.carlot.car_lot.dto.SaleSearchCriteria;
import com.carlot.car_lot.dto.UpdateSaleRequest;
import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.entity.Customer;
import com.carlot.car_lot.entity.Sale;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.enums.PaymentTerms;
import com.carlot.car_lot.enums.SaleStatus;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ConflictException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.CarRepository;
import com.carlot.car_lot.repository.PaymentRepository;
import com.carlot.car_lot.repository.SaleRepository;
import com.carlot.car_lot.repository.SaleSpecification;
import com.carlot.car_lot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Set;

import static com.carlot.car_lot.utility.TextUtils.blankToNull;

@Service
@RequiredArgsConstructor
public class SaleService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS = Set.of("reservedAt", "soldAt", "salePrice", "createdAt");

    private final SaleRepository saleRepository;
    private final CarRepository carRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final CarService carService;
    private final CustomerService customerService;

    /**
     * Changes the price, payment terms, due date and notes of a RESERVED sale (full replacement).
     * Once a sale is completed or cancelled it is closed and cannot be edited.
     */
    public Sale update(Long id, UpdateSaleRequest request) {
        Sale sale = getById(id);

        if (sale.getStatus() != SaleStatus.RESERVED) {
            throw new ConflictException("Only a reserved sale can be edited. This sale is " + sale.getStatus());
        }
        if (request.paymentTerms() == PaymentTerms.CASH && request.balanceDueDate() != null) {
            throw new BadRequestException("A balance due date is only for installment sales");
        }
        // The new price cannot be lower than the money already paid, or the remaining amount would be negative.
        long paid = paymentRepository.netPaidForSale(id);
        if (request.salePrice() < paid) {
            throw new BadRequestException("The price cannot be lower than the money already paid: " + paid);
        }

        sale.setPaymentTerms(request.paymentTerms());
        sale.setSalePrice(request.salePrice());
        sale.setBalanceDueDate(request.balanceDueDate());
        sale.setNotes(blankToNull(request.notes()));
        return saleRepository.save(sale);
    }

    /**
     * Completes a reserved sale: the sale becomes COMPLETED (with the time of sale) and the car becomes SOLD.
     * Both changes happen in one transaction.
     * Payment rule: the sale must be fully paid (cash or installment). An installment sale stays RESERVED,
     * with the car RESERVED, until its last installment is paid.
     */
    @Transactional
    public Sale complete(Long id) {
        Sale sale = getById(id);

        if (sale.getStatus() != SaleStatus.RESERVED) {
            throw new ConflictException("Only a reserved sale can be completed. This sale is " + sale.getStatus());
        }

        long paid = paymentRepository.netPaidForSale(id);
        if (!sale.isPaidEnoughToComplete(paid)) {
            throw new ConflictException("A sale must be fully paid before it is completed. Remaining: "
                    + (sale.getSalePrice() - paid));
        }

        sale.setStatus(SaleStatus.COMPLETED);
        sale.setSoldAt(LocalDateTime.now());
        sale.getCar().setStatus(CarStatus.SOLD);

        try {
            saleRepository.saveAndFlush(sale);
            carRepository.saveAndFlush(sale.getCar());
        } catch (ObjectOptimisticLockingFailureException e) {
            // Someone else changed the same car or sale at the same moment.
            throw new ConflictException("This sale was just changed by someone else. Reload and try again");
        }
        return sale;
    }

    /**
     * Cancels a reserved sale: the sale becomes CANCELLED and the car becomes AVAILABLE again.
     * A completed sale cannot be cancelled here: taking a sold car back needs its own flow (and refunds).
     * Money rule: if the customer already paid something, it must be refunded first (with REFUND payments),
     * so the paid amount is 0 when the sale is cancelled. Then no money is ever lost in a cancellation.
     */
    @Transactional
    public Sale cancel(Long id) {
        Sale sale = getById(id);

        if (sale.getStatus() != SaleStatus.RESERVED) {
            throw new ConflictException("Only a reserved sale can be cancelled. This sale is " + sale.getStatus());
        }

        long paid = paymentRepository.netPaidForSale(id);
        if (paid > 0) {
            throw new ConflictException("The customer has paid " + paid
                    + ". Refund this money first (record a REFUND payment), then cancel the sale");
        }

        sale.setStatus(SaleStatus.CANCELLED);
        sale.getCar().setStatus(CarStatus.AVAILABLE);

        try {
            saleRepository.saveAndFlush(sale);
            carRepository.saveAndFlush(sale.getCar());
        } catch (ObjectOptimisticLockingFailureException e) {
            // Someone else changed the same car or sale at the same moment.
            throw new ConflictException("This sale was just changed by someone else. Reload and try again");
        }
        return sale;
    }

    /**
     * Searches sales with optional filters, one page at a time.
     * Sorting is limited to a fixed list of fields.
     */
    public Page<Sale> search(SaleSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
        if (c.priceFrom() != null && c.priceTo() != null && c.priceFrom() > c.priceTo()) {
            throw new BadRequestException("priceFrom cannot be greater than priceTo");
        }
        if (c.reservedFrom() != null && c.reservedTo() != null && c.reservedFrom().isAfter(c.reservedTo())) {
            throw new BadRequestException("reservedFrom cannot be after reservedTo");
        }

        Specification<Sale> spec = Specification
                .where(SaleSpecification.textMatches(c.q()))
                .and(SaleSpecification.hasStatus(c.status()))
                .and(SaleSpecification.hasPaymentTerms(c.paymentTerms()))
                .and(SaleSpecification.forCar(c.carId()))
                .and(SaleSpecification.forCustomer(c.customerId()))
                .and(SaleSpecification.bySeller(c.sellerId()))
                .and(SaleSpecification.priceBetween(c.priceFrom(), c.priceTo()))
                .and(SaleSpecification.reservedBetween(c.reservedFrom(), c.reservedTo()));

        // The id is a second sort key so sales with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return saleRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /** Finds a sale by id; throws ResourceNotFoundException (404) if it does not exist. */
    public Sale getById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found"));
    }

    /**
     * Reserves a car for a customer. The sale starts as RESERVED and the car becomes RESERVED too.
     * Both changes happen in one transaction: either both are saved or none.
     */
    @Transactional
    public Sale reserve(SaleRequest request, String sellerPhone) {
        Car car = carService.getById(request.carId());                    // 404 if missing
        Customer customer = customerService.getById(request.customerId()); // 404 if missing
        User seller = userRepository.findByPhone(sellerPhone).orElseThrow();

        // Rules about the car
        if (car.getPurpose() == CarPurpose.RENT) {
            throw new BadRequestException("This car is for rent only and cannot be sold");
        }
        if (car.getStatus() != CarStatus.AVAILABLE) {
            throw new ConflictException("This car is not available. Its status is " + car.getStatus());
        }

        // Rule about the customer: a blacklisted customer cannot buy
        if (customer.isBlacklisted()) {
            throw new ConflictException("This customer is blacklisted and cannot buy a car");
        }

        // Rules about the request itself
        if (request.paymentTerms() == PaymentTerms.CASH && request.balanceDueDate() != null) {
            throw new BadRequestException("A balance due date is only for installment sales");
        }
        Long price = request.salePrice() != null ? request.salePrice() : car.getAskingPrice();
        if (price == null) {
            throw new BadRequestException("This car has no asking price, so a sale price is required");
        }

        Sale sale = new Sale();
        sale.setCar(car);
        sale.setCustomer(customer);
        sale.setSeller(seller);
        sale.setStatus(SaleStatus.RESERVED);
        sale.setPaymentTerms(request.paymentTerms());
        sale.setSalePrice(price);
        sale.setBalanceDueDate(request.balanceDueDate());
        sale.setNotes(blankToNull(request.notes()));
        sale.setReservedAt(LocalDateTime.now());

        car.setStatus(CarStatus.RESERVED);

        try {
            // Flush now, inside the method, so a clash with another request is reported as a normal 409.
            saleRepository.saveAndFlush(sale);
            carRepository.saveAndFlush(car);
        } catch (DataIntegrityViolationException | ObjectOptimisticLockingFailureException e) {
            // Two sellers reserved the same car at the same moment: the database rule (one active sale
            // per car) or the car's version number stopped the second one.
            throw new ConflictException("This car was just reserved by someone else");
        }
        return sale;
    }
}
