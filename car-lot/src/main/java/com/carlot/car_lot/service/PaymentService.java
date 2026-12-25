package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.PaymentRequest;
import com.carlot.car_lot.dto.PaymentSearchCriteria;
import com.carlot.car_lot.entity.Payment;
import com.carlot.car_lot.entity.Rental;
import com.carlot.car_lot.entity.Sale;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;
import com.carlot.car_lot.enums.RentalStatus;
import com.carlot.car_lot.enums.SaleStatus;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ConflictException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.PaymentRepository;
import com.carlot.car_lot.repository.PaymentSpecification;
import com.carlot.car_lot.repository.RentalRepository;
import com.carlot.car_lot.repository.SaleRepository;
import com.carlot.car_lot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

import static com.carlot.car_lot.utility.TextUtils.blankToNull;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS = Set.of("paidAt", "amount");

    private final PaymentRepository paymentRepository;
    private final SaleRepository saleRepository;
    private final RentalRepository rentalRepository;
    private final UserRepository userRepository;

    /**
     * Records a payment (or a refund) for a sale. A payment is never edited or deleted later:
     * a mistake is fixed with a REFUND, so there is always a clear trail of the money.
     */
    @Transactional
    public Payment addToSale(Long saleId, PaymentRequest request, String receiverPhone) {
        // The sale row is locked until the end of this transaction, so two payments for the same sale
        // cannot both pass the "not more than the price" check at the same moment.
        Sale sale = saleRepository.findByIdForUpdate(saleId)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found"));
        User receiver = userRepository.findByPhone(receiverPhone).orElseThrow();

        PaymentType type = request.type();
        boolean isRefund = type == PaymentType.REFUND;

        // Rules about the type and the sale
        if (type == PaymentType.RENTAL_FEE) {
            throw new BadRequestException("RENTAL_FEE is only for rentals, not for a sale");
        }
        if (sale.getStatus() == SaleStatus.CANCELLED && !isRefund) {
            throw new ConflictException("This sale is cancelled. Only a REFUND can be recorded on it");
        }

        // Rules about the method and the reference
        String reference = checkReference(request.method(), blankToNull(request.reference()));

        // Rules about the amount
        long netPaid = paymentRepository.netPaidForSale(saleId);
        if (isRefund) {
            if (request.amount() > netPaid) {
                throw new BadRequestException("The refund is more than the money paid. Paid so far: " + netPaid);
            }
            // A completed sale is fully paid and must stay fully paid, otherwise a sold car would show as unpaid.
            if (sale.getStatus() == SaleStatus.COMPLETED
                    && !sale.isPaidEnoughToComplete(netPaid - request.amount())) {
                throw new ConflictException("This sale is completed and fully paid, so it cannot be refunded");
            }
        } else {
            long remaining = sale.getSalePrice() - netPaid;
            if (request.amount() > remaining) {
                throw new BadRequestException(
                        "This payment is more than the remaining amount. Remaining: " + remaining);
            }
        }

        Payment payment = buildPayment(request, reference, receiver);
        payment.setSale(sale);
        return paymentRepository.save(payment);
    }

    /**
     * Records a payment for a rental. The customer pays AFTER the return, for the days he really used, so:
     * - only RENTAL_FEE is accepted (no deposit, no refund: nothing is paid before the total is known);
     * - the car must have been returned (that is when the total is saved);
     * - a payment cannot be more than what remains, so a rental can never be overpaid.
     */
    @Transactional
    public Payment addToRental(Long rentalId, PaymentRequest request, String receiverPhone) {
        // The rental row is locked until the end of this transaction, so two payments for the same rental
        // cannot both pass the "not more than the remaining amount" check at the same moment.
        Rental rental = rentalRepository.findByIdForUpdate(rentalId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental not found"));
        User receiver = userRepository.findByPhone(receiverPhone).orElseThrow();

        if (request.type() != PaymentType.RENTAL_FEE) {
            throw new BadRequestException("Only RENTAL_FEE can be recorded on a rental (no deposit and no refund)");
        }
        if (rental.getStatus() == RentalStatus.CLOSED) {
            throw new ConflictException("This rental is closed and fully paid");
        }
        if (rental.getStatus() == RentalStatus.CANCELLED) {
            throw new ConflictException("This rental is cancelled. No payment can be recorded on it");
        }
        if (rental.getTotalAmount() == null) {
            throw new ConflictException("The car has not been returned yet. The customer pays after the return");
        }

        String reference = checkReference(request.method(), blankToNull(request.reference()));

        long remaining = rental.getTotalAmount() - paymentRepository.netPaidForRental(rentalId);
        if (request.amount() > remaining) {
            throw new BadRequestException("This payment is more than the remaining amount. Remaining: " + remaining);
        }

        Payment payment = buildPayment(request, reference, receiver);
        payment.setRental(rental);
        return paymentRepository.save(payment);
    }

    /** The fields every payment has, whether it belongs to a sale or to a rental. The caller sets the owner. */
    private Payment buildPayment(PaymentRequest request, String reference, User receiver) {
        Payment payment = new Payment();
        payment.setType(request.type());
        payment.setAmount(request.amount());
        payment.setMethod(request.method());
        payment.setReference(reference);
        payment.setPaidAt(request.paidAt() != null ? request.paidAt() : LocalDateTime.now());
        payment.setReceivedBy(receiver);
        payment.setNotes(blankToNull(request.notes()));
        return payment;
    }

    /**
     * Searches payments with optional filters, one page at a time (the cashbook).
     * Sorting is limited to a fixed list of fields.
     */
    public Page<Payment> search(PaymentSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
        if (c.amountFrom() != null && c.amountTo() != null && c.amountFrom() > c.amountTo()) {
            throw new BadRequestException("amountFrom cannot be greater than amountTo");
        }
        if (c.paidFrom() != null && c.paidTo() != null && c.paidFrom().isAfter(c.paidTo())) {
            throw new BadRequestException("paidFrom cannot be after paidTo");
        }

        Specification<Payment> spec = Specification
                .where(PaymentSpecification.forSale(c.saleId()))
                .and(PaymentSpecification.hasType(c.type()))
                .and(PaymentSpecification.hasMethod(c.method()))
                .and(PaymentSpecification.receivedBy(c.receivedById()))
                .and(PaymentSpecification.referenceContains(c.reference()))
                .and(PaymentSpecification.amountBetween(c.amountFrom(), c.amountTo()))
                .and(PaymentSpecification.paidBetween(c.paidFrom(), c.paidTo()));

        // The id is a second sort key so payments with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return paymentRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /** All the payments of a sale, the oldest first. 404 if the sale does not exist. */
    public List<Payment> listForSale(Long saleId) {
        if (!saleRepository.existsById(saleId)) {
            throw new ResourceNotFoundException("Sale not found");
        }
        return paymentRepository.findBySaleIdOrderByPaidAtAscIdAsc(saleId);
    }

    /** All the payments of a rental, the oldest first. 404 if the rental does not exist. */
    public List<Payment> listForRental(Long rentalId) {
        if (!rentalRepository.existsById(rentalId)) {
            throw new ResourceNotFoundException("Rental not found");
        }
        return paymentRepository.findByRentalIdOrderByPaidAtAscIdAsc(rentalId);
    }

    /**
     * The reference is the number of a wallet or bank transaction, typed by the person:
     * CASH has none, the wallet and bank methods must have one, OTHER may have one.
     * The same reference cannot be recorded twice for the same method (it is almost surely a double entry).
     */
    private String checkReference(PaymentMethod method, String reference) {
        if (method == PaymentMethod.CASH && reference != null) {
            throw new BadRequestException("A cash payment has no reference");
        }
        boolean needsReference = method == PaymentMethod.BANKILY || method == PaymentMethod.MASRVI
                || method == PaymentMethod.SEDAD || method == PaymentMethod.BANK_TRANSFER;
        if (needsReference && reference == null) {
            throw new BadRequestException("A reference is required for " + method);
        }
        if (reference != null && paymentRepository.existsByMethodAndReference(method, reference)) {
            throw new ConflictException("This reference was already recorded for " + method);
        }
        return reference;
    }
}
