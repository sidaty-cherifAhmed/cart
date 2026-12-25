package com.carlot.car_lot.enums;

import com.carlot.car_lot.exception.BadRequestException;

/** The two documents we keep for a customer. The path value is what appears in the URL. */
public enum DocumentType {

    ID("id"),
    LICENSE("license");

    private final String path;

    DocumentType(String path) {
        this.path = path;
    }

    public String getPath() {
        return path;
    }

    /** Converts the URL value ("id" or "license") to a type; throws 400 for anything else. */
    public static DocumentType fromPath(String value) {
        for (DocumentType type : values()) {
            if (type.path.equalsIgnoreCase(value)) {
                return type;
            }
        }
        throw new BadRequestException("Unknown document type '" + value + "'. Allowed: id, license");
    }
}
