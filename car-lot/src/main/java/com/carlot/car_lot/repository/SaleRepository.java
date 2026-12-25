package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Sale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SaleRepository extends JpaRepository<Sale, Long>, JpaSpecificationExecutor<Sale> {

    boolean existsByCarId(Long carId);

    boolean existsByCustomerId(Long customerId);

    /**
     * Finds a sale and LOCKS its row until the transaction ends. Used when recording a payment: two payments for
     * the same sale at the same moment wait for each other, so together they cannot go above the sale price.
     * It is plain SQL on purpose: with @Lock, Hibernate writes "for update of s1_0", which MariaDB does not
     * understand (it gave a 500 error). Plain "for update" works on both MariaDB and MySQL.
     * It must be called inside a transaction, otherwise the lock is released at once.
     */
    @Query(value = "select * from sales where id = :id for update", nativeQuery = true)
    Optional<Sale> findByIdForUpdate(@Param("id") Long id);

    /**
     * Dashboard: the RESERVED installment sales whose balance due date has passed ("late installments").
     * Each row is {remaining amount, balance due date}, where remaining = price minus the money paid
     * (refunds counted). A sale that is fully paid but not completed yet has 0 remaining: the service ignores it.
     * These sales are few, so adding them up in Java keeps the query simple.
     */
    @Query("""
            select s.salePrice - coalesce((select sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                                           then -p.amount else p.amount end)
                                           from Payment p
                                           where p.sale = s), 0L),
                   s.balanceDueDate
            from Sale s
            where s.status = com.carlot.car_lot.enums.SaleStatus.RESERVED
              and s.paymentTerms = com.carlot.car_lot.enums.PaymentTerms.INSTALLMENT
              and s.balanceDueDate is not null
              and s.balanceDueDate < :today
            """)
    List<Object[]> lateInstallments(@Param("today") LocalDate today);

    /**
     * Dashboard: the reservations that have blocked a car for too long (RESERVED, reserved before "limit").
     * One row: {how many, the earliest reservation time among them}. The earliest is null if there are none.
     */
    @Query("""
            select count(s), min(s.reservedAt)
            from Sale s
            where s.status = com.carlot.car_lot.enums.SaleStatus.RESERVED
              and s.reservedAt < :limit
            """)
    List<Object[]> longReservations(@Param("limit") LocalDateTime limit);

    /**
     * Dashboard: how many sales were COMPLETED in each MONTH (by the day of the sale), for the chart of sales.
     * Each row is {year, month (1 to 12), count}. A month with no sale has no row (the service fills it with 0).
     */
    @Query("""
            select year(s.soldAt), month(s.soldAt), count(s)
            from Sale s
            where s.status = com.carlot.car_lot.enums.SaleStatus.COMPLETED
              and s.soldAt >= :from and s.soldAt < :to
            group by year(s.soldAt), month(s.soldAt)
            """)
    List<Object[]> completedPerMonth(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /**
     * The search page shows the car, the customer and the seller of every sale.
     * Loading them in the same query avoids 3 extra queries for each sale on the page.
     */
    @Override
    @EntityGraph(attributePaths = {"car", "customer", "seller"})
    Page<Sale> findAll(Specification<Sale> spec, Pageable pageable);
}
