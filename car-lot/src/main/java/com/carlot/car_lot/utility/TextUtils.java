package com.carlot.car_lot.utility;

/** Small helpers for text values, shared by all services. */
public final class TextUtils {

    private TextUtils() {
    }

    /**
     * Trims the text, and returns null if it is null or empty.
     * Needed for UNIQUE columns (plate, VIN, national ID): two empty strings would clash, but two NULLs do not.
     * It is also used for optional text fields, so an empty string is never stored.
     */
    public static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
