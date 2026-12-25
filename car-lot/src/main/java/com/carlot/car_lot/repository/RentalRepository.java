package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Rental;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RentalRepository extends JpaRepository<Rental, Long>, JpaSpecificationExecutor<Rental> {

    boolean existsByCarId(Long carId);

    boolean existsByCustomerId(Long customerId);

    /**
     * Finds a rental and LOCKS its row until the transaction ends. Used when recording a payment: two payments for
     * the same rental at the same moment wait for each other, so together they cannot go above the total.
     * Plain SQL on purpose, for the same reason as in SaleRepository: MariaDB does not understand the
     * "for update of ..." that Hibernate writes for @Lock. Call it inside a transaction.
     */
    @Query(value = "select * from rentals where id = :id for update", nativeQuery = true)
    Optional<Rental> findByIdForUpdate(@Param("id") Long id);

    /**
     * Dashboard: the cars that should already be back (ACTIVE, not returned, expected return before "now").
     * One row: {how many, the earliest expected return time among them}. The earliest is null if there are none.
     */
    @Query("""
            select count(r), min(r.expectedReturnAt)
            from Rental r
            where r.status = com.carlot.car_lot.enums.RentalStatus.ACTIVE
              and r.actualReturnAt is null
              and r.expectedReturnAt < :now
            """)
    List<Object[]> overdueStats(@Param("now") LocalDateTime now);

    /**
     * Dashboard: for every ACTIVE rental whose car was returned, how much the customer still owes and when the car
     * came back. Each row is {remaining amount, return time}. A rental that is fully paid but not closed yet has a
     * remaining amount of 0; the service ignores those rows. These rentals are always few (they wait for payment),
     * so adding them up in Java is fine and keeps the query simple.
     */
    @Query("""
            select r.totalAmount - coalesce((select sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                                             then -p.amount else p.amount end)
                                             from Payment p
                                             where p.rental = r), 0L),
                   r.actualReturnAt
            from Rental r
            where r.status = com.carlot.car_lot.enums.RentalStatus.ACTIVE
              and r.totalAmount is not null
            """)
    List<Object[]> returnedRentalsRemaining();

    /**
     * The search page shows the car, the customer and the staff of every rental.
     * Loading them in the same query avoids up to 4 extra queries for each rental on the page.
     */
    @Override
    @EntityGraph(attributePaths = {"car", "customer", "openedBy", "closedBy"})
    Page<Rental> findAll(Specification<Rental> spec, Pageable pageable);
}
