package com.carlot.car_lot.dto;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/** One page of results, in a stable JSON shape that we control. */
public record PageResponse<T>(
        List<T> content,
        int page,             // zero-based page number
        int size,
        long totalElements,
        int totalPages
) {

    /** Converts a page of entities into a page of response objects. */
    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
