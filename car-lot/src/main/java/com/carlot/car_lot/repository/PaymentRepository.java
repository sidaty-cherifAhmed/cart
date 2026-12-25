package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Payment;
import com.carlot.car_lot.enums.PaymentMethod;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long>, JpaSpecificationExecutor<Payment> {

    /** The search page shows who received each payment: load the receiver in the same query. */
    @Override
    @EntityGraph(attributePaths = "receivedBy")
    Page<Payment> findAll(Specification<Payment> spec, Pageable pageable);

    /** All payments of one sale, the oldest first. The receiver is loaded in the same query. */
    @EntityGraph(attributePaths = "receivedBy")
    List<Payment> findBySaleIdOrderByPaidAtAscIdAsc(Long saleId);

    /** All payments of one rental, the oldest first. The receiver is loaded in the same query. */
    @EntityGraph(attributePaths = "receivedBy")
    List<Payment> findByRentalIdOrderByPaidAtAscIdAsc(Long rentalId);

    /** Has this wallet or bank reference already been recorded with this method? */
    boolean existsByMethodAndReference(PaymentMethod method, String reference);

    /**
     * The money really paid for a sale: all payments, minus the refunds.
     * Returns 0 if the sale has no payments yet.
     */
    @Query("""
            select coalesce(sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                     then -p.amount else p.amount end), 0L)
            from Payment p
            where p.sale.id = :saleId
            """)
    long netPaidForSale(@Param("saleId") Long saleId);

    /**
     * The same sum for many rentals in ONE query (used for a page of rentals).
     * Each row is {rentalId, netPaid}. A rental with no payments has no row.
     */
    @Query("""
            select p.rental.id, sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                         then -p.amount else p.amount end)
            from Payment p
            where p.rental.id in :rentalIds
            group by p.rental.id
            """)
    List<Object[]> netPaidForRentals(@Param("rentalIds") Collection<Long> rentalIds);

    /**
     * Dashboard: the money really collected in a period, for sales and rentals together:
     * all payments minus the refunds, by the time of the payment. "from" is included, "to" is NOT
     * (so a payment at 31 Jan 18:30 belongs to January when "to" is 1 Feb 00:00). Returns 0 if there is nothing.
     */
    @Query("""
            select coalesce(sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                     then -p.amount else p.amount end), 0L)
            from Payment p
            where p.paidAt >= :from and p.paidAt < :to
            """)
    long collectedBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /**
     * Dashboard: the same collected money, split by DAY, for the line of a month.
     * Each row is {the day, the amount}. A day with no payment has no row (the service fills it with 0).
     */
    @Query("""
            select cast(p.paidAt as date),
                   sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                            then -p.amount else p.amount end)
            from Payment p
            where p.paidAt >= :from and p.paidAt < :to
            group by cast(p.paidAt as date)
            order by cast(p.paidAt as date)
            """)
    List<Object[]> collectedPerDay(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /**
     * Dashboard: the collected money split by MONTH, for the chart of the last months.
     * Each row is {year, month (1 to 12), amount}. A month with no payment has no row (the service fills it with 0).
     */
    @Query("""
            select year(p.paidAt), month(p.paidAt),
                   sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                            then -p.amount else p.amount end)
            from Payment p
            where p.paidAt >= :from and p.paidAt < :to
            group by year(p.paidAt), month(p.paidAt)
            """)
    List<Object[]> collectedPerMonth(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /** The money really paid for a rental: all payments, minus the refunds. Returns 0 if there are none. */
    @Query("""
            select coalesce(sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                     then -p.amount else p.amount end), 0L)
            from Payment p
            where p.rental.id = :rentalId
            """)
    long netPaidForRental(@Param("rentalId") Long rentalId);

    /**
     * The same sum for many sales in ONE query (used for a page of sales).
     * Each row is {saleId, netPaid}. A sale with no payments has no row.
     */
    @Query("""
            select p.sale.id, sum(case when p.type = com.carlot.car_lot.enums.PaymentType.REFUND
                                       then -p.amount else p.amount end)
            from Payment p
            where p.sale.id in :saleIds
            group by p.sale.id
            """)
    List<Object[]> netPaidForSales(@Param("saleIds") Collection<Long> saleIds);
}
