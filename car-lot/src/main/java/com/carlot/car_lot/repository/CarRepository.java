package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface CarRepository extends JpaRepository<Car, Long>, JpaSpecificationExecutor<Car> {

    boolean existsByPlateNumber(String plateNumber);

    boolean existsByVin(String vin);

    /**
     * Dashboard: how many cars are in each status. Each row is {status, count}.
     * A status with no car has no row (the service fills it with 0).
     */
    @Query("select c.status, count(c) from Car c group by c.status")
    List<Object[]> countPerStatus();

    /**
     * Dashboard: the value of the stock for sale: the asking prices of the AVAILABLE cars that are for sale
     * (purpose SALE or BOTH). A car without an asking price adds nothing. Returns 0 if there is none.
     */
    @Query("""
            select coalesce(sum(c.askingPrice), 0L)
            from Car c
            where c.status = com.carlot.car_lot.enums.CarStatus.AVAILABLE
              and c.purpose in (com.carlot.car_lot.enums.CarPurpose.SALE, com.carlot.car_lot.enums.CarPurpose.BOTH)
            """)
    long availableStockValue();

    /**
     * Dashboard: the AVAILABLE cars that arrived BEFORE a date, the oldest first. These cars have waited too long:
     * the owner may lower the price. Use the Pageable to take only the first few (for example the first 5).
     */
    @Query("""
            select c
            from Car c
            where c.status = com.carlot.car_lot.enums.CarStatus.AVAILABLE and c.arrivedAt < :before
            order by c.arrivedAt asc, c.id asc
            """)
    List<Car> oldAvailableCars(@Param("before") LocalDate before, Pageable limit);

    /** Dashboard: how many AVAILABLE cars arrived before a date (the total behind the short list above). */
    long countByStatusAndArrivedAtBefore(CarStatus status, LocalDate before);

    /**
     * Dashboard: the cars that can be rented: purpose RENT or BOTH, and not sold.
     * Together with "how many are RENTED now" it gives the usage of the rental fleet.
     */
    long countByPurposeInAndStatusNot(Collection<CarPurpose> purposes, CarStatus status);

    /** Dashboard: how many cars have this status (used for the cars that are RENTED now). */
    long countByStatus(CarStatus status);
}
