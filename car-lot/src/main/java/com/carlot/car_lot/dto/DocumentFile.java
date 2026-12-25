package com.carlot.car_lot.dto;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;

/** A stored document ready to be sent to the browser: the file itself and its image type. */
public record DocumentFile(Resource resource, MediaType mediaType) {
}
