package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long>, JpaSpecificationExecutor<Expense> {

    boolean existsByCarId(Long carId);

    /**
     * Dashboard: the money spent in a period, by the day of the expense. "from" is included, "to" is NOT
     * (so for January pass 1 Jan and 1 Feb). Returns 0 if there are no expenses.
     */
    @Query("""
            select coalesce(sum(e.amount), 0L)
            from Expense e
            where e.spentAt >= :from and e.spentAt < :to
            """)
    long spentBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

    /**
     * Dashboard: the money spent split by MONTH, for the chart of the last months.
     * Each row is {year, month (1 to 12), amount}. A month with no expense has no row (the service fills it with 0).
     */
    @Query("""
            select year(e.spentAt), month(e.spentAt), sum(e.amount)
            from Expense e
            where e.spentAt >= :from and e.spentAt < :to
            group by year(e.spentAt), month(e.spentAt)
            """)
    List<Object[]> spentPerMonth(@Param("from") LocalDate from, @Param("to") LocalDate to);

    /**
     * Dashboard: the same money split by category, the biggest first.
     * Each row is {the category, the amount}. A category with no expense has no row.
     */
    @Query("""
            select e.category, sum(e.amount)
            from Expense e
            where e.spentAt >= :from and e.spentAt < :to
            group by e.category
            order by sum(e.amount) desc
            """)
    List<Object[]> spentPerCategory(@Param("from") LocalDate from, @Param("to") LocalDate to);

    /**
     * The search page needs the car and the creator of every expense (for the car name and the user name).
     * Loading them in the same query avoids 2 extra queries for each expense on the page.
     */
    @Override
    @EntityGraph(attributePaths = {"car", "createdBy"})
    Page<Expense> findAll(Specification<Expense> spec, Pageable pageable);
}
