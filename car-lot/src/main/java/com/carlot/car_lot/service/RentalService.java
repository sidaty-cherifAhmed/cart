package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.RentalRequest;
import com.carlot.car_lot.dto.RentalSearchCriteria;
import com.carlot.car_lot.dto.ReturnRentalRequest;
import com.carlot.car_lot.dto.UpdateRentalRequest;
import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.entity.Customer;
import com.carlot.car_lot.entity.Rental;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.enums.RentalStatus;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ConflictException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.CarRepository;
import com.carlot.car_lot.repository.PaymentRepository;
import com.carlot.car_lot.repository.RentalRepository;
import com.carlot.car_lot.repository.RentalSpecification;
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
public class RentalService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS =
            Set.of("startAt", "expectedReturnAt", "actualReturnAt", "totalAmount", "createdAt");

    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final CarService carService;
    private final CustomerService customerService;

    /**
     * The car comes back. The staff sends what they found; the system counts the real days and SAVES THE TOTAL:
     * total = days x daily rate + damage amount + fuel charge. Every started 24 hours is a day (minimum 1).
     * The rental stays ACTIVE (and the car RENTED) until the customer has paid; then it is closed.
     * The car's mileage is updated to the end mileage.
     */
    @Transactional
    public Rental returnCar(Long id, ReturnRentalRequest request) {
        Rental rental = getById(id);

        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new ConflictException("Only an active rental can be returned. This rental is " + rental.getStatus());
        }
        if (rental.getActualReturnAt() != null) {
            throw new ConflictException("The car was already returned for this rental");
        }

        LocalDateTime returnedAt = request.returnedAt() != null ? request.returnedAt() : LocalDateTime.now();
        if (returnedAt.isBefore(rental.getStartAt())) {
            throw new BadRequestException("The return time cannot be before the start time");
        }
        if (request.endMileageKm() < rental.getStartMileageKm()) {
            throw new BadRequestException("The end mileage cannot be lower than the start mileage: "
                    + rental.getStartMileageKm());
        }

        long damageAmount = request.damageAmount() != null ? request.damageAmount() : 0L;
        long fuelCharge = request.fuelCharge() != null ? request.fuelCharge() : 0L;
        long days = Rental.countDays(rental.getStartAt(), returnedAt);

        rental.setActualReturnAt(returnedAt);
        rental.setEndMileageKm(request.endMileageKm());
        rental.setEndFuelPercent(request.endFuelPercent());
        rental.setDamageNotes(blankToNull(request.damageNotes()));
        rental.setDamageAmount(damageAmount);
        rental.setFuelCharge(fuelCharge);
        rental.setTotalAmount(days * rental.getDailyRate() + damageAmount + fuelCharge);

        Car car = rental.getCar();
        car.setMileageKm(request.endMileageKm());

        try {
            rentalRepository.saveAndFlush(rental);
            carRepository.saveAndFlush(car);
        } catch (ObjectOptimisticLockingFailureException e) {
            // Someone else changed the same car or rental at the same moment.
            throw new ConflictException("This rental was just changed by someone else. Reload and try again");
        }
        return rental;
    }

    /**
     * Closes a rental: it becomes CLOSED and the car is released (AVAILABLE, or MAINTENANCE if the staff say so).
     * Rule: the car must have been returned and the rental must be FULLY paid (remaining = exactly 0).
     * Both changes happen in one transaction.
     */
    @Transactional
    public Rental close(Long id, boolean needsMaintenance, String closerPhone) {
        Rental rental = getById(id);
        User closer = userRepository.findByPhone(closerPhone).orElseThrow();

        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new ConflictException("Only an active rental can be closed. This rental is " + rental.getStatus());
        }
        if (rental.getTotalAmount() == null) {
            throw new ConflictException("The car has not been returned yet, so this rental cannot be closed");
        }

        long remaining = rental.getTotalAmount() - paymentRepository.netPaidForRental(id);
        if (remaining != 0) {
            throw new ConflictException("The rental must be fully paid before it is closed. Remaining: " + remaining);
        }

        rental.setStatus(RentalStatus.CLOSED);
        rental.setClosedBy(closer);
        rental.getCar().setStatus(needsMaintenance ? CarStatus.MAINTENANCE : CarStatus.AVAILABLE);

        try {
            rentalRepository.saveAndFlush(rental);
            carRepository.saveAndFlush(rental.getCar());
        } catch (ObjectOptimisticLockingFailureException e) {
            // Someone else changed the same car or rental at the same moment.
            throw new ConflictException("This rental was just changed by someone else. Reload and try again");
        }
        return rental;
    }

    /**
     * Cancels an ACTIVE rental whose car has NOT been returned yet (for example, the customer never took the car,
     * or the rental was opened by mistake). The rental becomes CANCELLED and the car becomes AVAILABLE again.
     * Once the car is returned the total exists and the customer owes it, so the rental can only be paid and closed.
     * No money check is needed: nothing can be paid before the return, so there is nothing to refund.
     */
    @Transactional
    public Rental cancel(Long id) {
        Rental rental = getById(id);

        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new ConflictException("Only an active rental can be cancelled. This rental is " + rental.getStatus());
        }
        if (rental.getActualReturnAt() != null) {
            throw new ConflictException("The car was already returned, so this rental cannot be cancelled. "
                    + "It must be paid and closed");
        }

        rental.setStatus(RentalStatus.CANCELLED);
        rental.getCar().setStatus(CarStatus.AVAILABLE);

        try {
            rentalRepository.saveAndFlush(rental);
            carRepository.saveAndFlush(rental.getCar());
        } catch (ObjectOptimisticLockingFailureException e) {
            // Someone else changed the same car or rental at the same moment.
            throw new ConflictException("This rental was just changed by someone else. Reload and try again");
        }
        return rental;
    }

    /**
     * Changes the expected return time and the notes of an ACTIVE rental that has not been returned yet
     * (full replacement). Once the car is returned, or the rental is closed or cancelled, it cannot be edited.
     */
    public Rental update(Long id, UpdateRentalRequest request) {
        Rental rental = getById(id);

        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new ConflictException("Only an active rental can be edited. This rental is " + rental.getStatus());
        }
        if (rental.getActualReturnAt() != null) {
            throw new ConflictException("The car was already returned, so this rental can no longer be edited");
        }
        if (!request.expectedReturnAt().isAfter(rental.getStartAt())) {
            throw new BadRequestException("The expected return time must be after the start time");
        }

        rental.setExpectedReturnAt(request.expectedReturnAt());
        rental.setNotes(blankToNull(request.notes()));
        return rentalRepository.save(rental);
    }

    /**
     * Searches rentals with optional filters, one page at a time.
     * Sorting is limited to a fixed list of fields.
     */
    public Page<Rental> search(RentalSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
        if (c.startedFrom() != null && c.startedTo() != null && c.startedFrom().isAfter(c.startedTo())) {
            throw new BadRequestException("startedFrom cannot be after startedTo");
        }

        Specification<Rental> spec = Specification
                .where(RentalSpecification.textMatches(c.q()))
                .and(RentalSpecification.hasStatus(c.status()))
                .and(RentalSpecification.forCar(c.carId()))
                .and(RentalSpecification.forCustomer(c.customerId()))
                .and(RentalSpecification.overdue(c.overdue()))
                .and(RentalSpecification.unpaid(c.unpaid()))
                .and(RentalSpecification.startedBetween(c.startedFrom(), c.startedTo()));

        // The id is a second sort key so rentals with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return rentalRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /** Finds a rental by id; throws ResourceNotFoundException (404) if it does not exist. */
    public Rental getById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rental not found"));
    }

    /**
     * Opens a rental: a customer takes a car. The rental starts as ACTIVE and the car becomes RENTED.
     * Both changes happen in one transaction: either both are saved or none.
     */
    @Transactional
    public Rental open(RentalRequest request, String openerPhone) {
        Car car = carService.getById(request.carId());                      // 404 if missing
        Customer customer = customerService.getById(request.customerId());   // 404 if missing
        User opener = userRepository.findByPhone(openerPhone).orElseThrow();

        // Rules about the car
        if (car.getPurpose() == CarPurpose.SALE) {
            throw new BadRequestException("This car is for sale only and cannot be rented");
        }
        if (car.getStatus() != CarStatus.AVAILABLE) {
            throw new ConflictException("This car is not available. Its status is " + car.getStatus());
        }

        // Rule about the customer: a blacklisted customer cannot rent
        if (customer.isBlacklisted()) {
            throw new ConflictException("This customer is blacklisted and cannot rent a car");
        }

        // Values that come from the request, or else from the car
        Long dailyRate = request.dailyRate() != null ? request.dailyRate() : car.getDailyRate();
        if (dailyRate == null) {
            throw new BadRequestException("This car has no daily rate, so a daily rate is required");
        }
        Integer startMileage = request.startMileageKm() != null ? request.startMileageKm() : car.getMileageKm();
        if (startMileage == null) {
            throw new BadRequestException("This car has no mileage, so a start mileage is required");
        }

        LocalDateTime startAt = request.startAt() != null ? request.startAt() : LocalDateTime.now();
        if (!request.expectedReturnAt().isAfter(startAt)) {
            throw new BadRequestException("The expected return time must be after the start time");
        }

        Rental rental = new Rental();
        rental.setCar(car);
        rental.setCustomer(customer);
        rental.setOpenedBy(opener);
        rental.setStatus(RentalStatus.ACTIVE);
        rental.setStartAt(startAt);
        rental.setExpectedReturnAt(request.expectedReturnAt());
        rental.setDailyRate(dailyRate);             // copied now, so a later change of the car's rate does not touch this rental
        rental.setStartMileageKm(startMileage);
        rental.setStartFuelPercent(request.startFuelPercent());
        rental.setNotes(blankToNull(request.notes()));

        car.setStatus(CarStatus.RENTED);

        try {
            // Flush now, inside the method, so a clash with another request is reported as a normal 409.
            rentalRepository.saveAndFlush(rental);
            carRepository.saveAndFlush(car);
        } catch (DataIntegrityViolationException | ObjectOptimisticLockingFailureException e) {
            // Two staff members rented the same car at the same moment: the database rule (one active rental
            // per car) or the car's version number stopped the second one.
            throw new ConflictException("This car was just rented by someone else");
        }
        return rental;
    }
}
