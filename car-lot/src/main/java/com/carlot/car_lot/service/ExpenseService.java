package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.ExpenseRequest;
import com.carlot.car_lot.dto.ExpenseSearchCriteria;
import com.carlot.car_lot.dto.ExpenseTotalResponse;
import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.entity.Expense;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.ExpenseRepository;
import com.carlot.car_lot.repository.ExpenseSpecification;
import com.carlot.car_lot.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.Set;

import static com.carlot.car_lot.utility.TextUtils.blankToNull;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS = Set.of("spentAt", "amount", "createdAt");

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final CarService carService;
    private final EntityManager entityManager;

    /** Records a new expense for a car. The creator is the logged-in user. */
    public Expense create(ExpenseRequest request, String creatorPhone) {
        Car car = carService.getById(request.carId());   // 404 if the car does not exist
        User creator = userRepository.findByPhone(creatorPhone).orElseThrow();

        Expense expense = new Expense();
        applyRequest(expense, request, car);
        expense.setCreatedBy(creator);
        return expenseRepository.save(expense);
    }

    /**
     * Updates an expense (full replacement). The car can be changed too, to fix an expense put on the wrong car.
     * The creator is never changed: it stays the person who first recorded it.
     */
    public Expense update(Long id, ExpenseRequest request) {
        Expense expense = getById(id);
        Car car = carService.getById(request.carId());   // 404 if the car does not exist

        applyRequest(expense, request, car);
        return expenseRepository.save(expense);
    }

    /**
     * Searches expenses with optional filters, one page at a time.
     * Sorting is limited to a fixed list of fields.
     */
    public Page<Expense> search(ExpenseSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }

        Specification<Expense> spec = toSpecification(c);

        // The id is a second sort key so expenses with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return expenseRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /**
     * The sum of the amounts, and the number of expenses, that match the same filters as the search.
     * Example: all repairs of one car, or everything spent in one month.
     */
    public ExpenseTotalResponse total(ExpenseSearchCriteria c) {
        Specification<Expense> spec = toSpecification(c);

        // The sum is done by the database, so we never load all the expenses into memory.
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Long> query = cb.createQuery(Long.class);
        Root<Expense> root = query.from(Expense.class);
        query.select(cb.sum(root.<Long>get("amount")));
        query.where(spec.toPredicate(root, query, cb));

        Long sum = entityManager.createQuery(query).getSingleResult();   // null when nothing matches
        return new ExpenseTotalResponse(sum != null ? sum : 0L, expenseRepository.count(spec));
    }

    /** Checks the filters and turns them into one search condition; shared by search and total. */
    private Specification<Expense> toSpecification(ExpenseSearchCriteria c) {
        if (c.spentFrom() != null && c.spentTo() != null && c.spentFrom().isAfter(c.spentTo())) {
            throw new BadRequestException("spentFrom cannot be after spentTo");
        }
        if (c.amountFrom() != null && c.amountTo() != null && c.amountFrom() > c.amountTo()) {
            throw new BadRequestException("amountFrom cannot be greater than amountTo");
        }

        return Specification
                .where(ExpenseSpecification.forCar(c.carId()))
                .and(ExpenseSpecification.hasCategory(c.category()))
                .and(ExpenseSpecification.createdBy(c.createdById()))
                .and(ExpenseSpecification.descriptionContains(c.text()))
                .and(ExpenseSpecification.spentBetween(c.spentFrom(), c.spentTo()))
                .and(ExpenseSpecification.amountBetween(c.amountFrom(), c.amountTo()));
    }

    /** Permanently deletes an expense (404 if it does not exist). Nothing else depends on an expense. */
    public void delete(Long id) {
        expenseRepository.delete(getById(id));
    }

    /** Finds an expense by id; throws ResourceNotFoundException (404) if it does not exist. */
    public Expense getById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));
    }

    /** Copies the request fields onto the expense; shared by create and update. */
    private void applyRequest(Expense expense, ExpenseRequest request, Car car) {
        expense.setCar(car);
        expense.setCategory(request.category());
        expense.setAmount(request.amount());
        // A new Expense already starts with today's date, and an existing one keeps its date,
        // so a missing date never overwrites a real one.
        if (request.spentAt() != null) {
            expense.setSpentAt(request.spentAt());
        }
        expense.setDescription(blankToNull(request.description()));
    }
}
