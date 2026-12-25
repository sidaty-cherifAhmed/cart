package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.CarRequest;
import com.carlot.car_lot.dto.CarSearchCriteria;
import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.entity.CarPhoto;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ConflictException;
import com.carlot.car_lot.exception.DuplicateResourceException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.CarRepository;
import com.carlot.car_lot.repository.CarSpecification;
import com.carlot.car_lot.repository.ExpenseRepository;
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

import static com.carlot.car_lot.utility.TextUtils.blankToNull;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CarService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS =
            Set.of("createdAt", "arrivedAt", "brand", "model", "year", "askingPrice", "mileageKm");

    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final SaleRepository saleRepository;
    private final RentalRepository rentalRepository;
    private final ExpenseRepository expenseRepository;
    private final FileStorageService fileStorageService;

    /** Adds a new car. It starts as AVAILABLE and records who created it. */
    public Car create(CarRequest request, String creatorPhone) {
        String plate = blankToNull(request.plateNumber());
        String vin = blankToNull(request.vin());

        if (plate != null && carRepository.existsByPlateNumber(plate)) {
            throw new DuplicateResourceException("A car with this plate number already exists");
        }
        if (vin != null && carRepository.existsByVin(vin)) {
            throw new DuplicateResourceException("A car with this VIN already exists");
        }

        User creator = userRepository.findByPhone(creatorPhone).orElseThrow();

        Car car = new Car();
        applyRequest(car, request);
        car.setStatus(CarStatus.AVAILABLE);
        car.setCreatedBy(creator);
        return carRepository.save(car);
    }

    /** Finds a car by id; throws ResourceNotFoundException (404) if it does not exist. */
    public Car getById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found"));
    }

    /**
     * Updates a car's details. Status and creator are not touched here.
     * A plate or VIN is a duplicate only if ANOTHER car already uses it.
     */
    public Car update(Long id, CarRequest request) {
        Car car = getById(id);

        String plate = blankToNull(request.plateNumber());
        String vin = blankToNull(request.vin());

        if (plate != null && !plate.equals(car.getPlateNumber()) && carRepository.existsByPlateNumber(plate)) {
            throw new DuplicateResourceException("A car with this plate number already exists");
        }
        if (vin != null && !vin.equals(car.getVin()) && carRepository.existsByVin(vin)) {
            throw new DuplicateResourceException("A car with this VIN already exists");
        }

        applyRequest(car, request);
        return carRepository.save(car);
    }

    /**
     * Searches cars with optional filters, one page at a time.
     * Sorting is limited to a fixed list of fields: the client must not be able to sort by
     * (and so indirectly learn about) fields such as the purchase price.
     */
    public Page<Car> search(CarSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }

        Specification<Car> spec = Specification
                .where(CarSpecification.textMatches(c.q()))
                .and(CarSpecification.brandContains(c.brand()))
                .and(CarSpecification.modelContains(c.model()))
                .and(CarSpecification.hasStatus(c.status()))
                .and(CarSpecification.hasPurpose(c.purpose()))
                .and(CarSpecification.yearBetween(c.yearFrom(), c.yearTo()))
                .and(CarSpecification.askingPriceBetween(c.priceFrom(), c.priceTo()));

        // The id is a second sort key so cars with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return carRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /**
     * Permanently deletes a car, its photo rows and its photo files.
     * Refused (409) if the car has any sale, rental or expense, because that history must be kept.
     */
    @Transactional
    public void delete(Long id) {
        Car car = getById(id);

        if (saleRepository.existsByCarId(id) || rentalRepository.existsByCarId(id)) {
            throw new ConflictException("This car has sales or rentals and cannot be deleted");
        }
        if (expenseRepository.existsByCarId(id)) {
            throw new ConflictException("This car has recorded expenses and cannot be deleted");
        }

        List<String> photoUrls = car.getPhotos().stream().map(CarPhoto::getUrl).toList();

        carRepository.delete(car);   // photo rows are removed with it (cascade)
        carRepository.flush();       // make sure the database accepted the delete before touching files

        photoUrls.forEach(fileStorageService::delete);
    }

    /**
     * Manual status change, only between AVAILABLE and MAINTENANCE.
     * RESERVED, RENTED and SOLD are set by the sale and rental flows, so they cannot be set
     * here, and a car in one of those states cannot be changed manually.
     */
    public Car updateStatus(Long id, CarStatus newStatus) {
        if (newStatus != CarStatus.AVAILABLE && newStatus != CarStatus.MAINTENANCE) {
            throw new BadRequestException("Status can only be set manually to AVAILABLE or MAINTENANCE");
        }

        Car car = getById(id);

        if (car.getStatus() != CarStatus.AVAILABLE && car.getStatus() != CarStatus.MAINTENANCE) {
            throw new BadRequestException("Cannot change the status of a car that is " + car.getStatus());
        }

        car.setStatus(newStatus);
        return carRepository.save(car);
    }

    /** Copies the request fields onto the car; shared by create and update. */
    private void applyRequest(Car car, CarRequest request) {
        car.setBrand(request.brand());
        car.setModel(request.model());
        car.setYear(request.year());
        car.setColor(request.color());
        car.setPlateNumber(blankToNull(request.plateNumber()));
        car.setVin(blankToNull(request.vin()));
        car.setFuelType(request.fuelType());
        car.setTransmission(request.transmission());
        car.setMileageKm(request.mileageKm());
        car.setPurpose(request.purpose());
        car.setPurchasePrice(request.purchasePrice());
        car.setAskingPrice(request.askingPrice());
        car.setDailyRate(request.dailyRate());
        car.setArrivedAt(request.arrivedAt() != null ? request.arrivedAt() : LocalDate.now());
        car.setNotes(request.notes());
    }
}
