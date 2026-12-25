package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.CarPhotoResponse;
import com.carlot.car_lot.dto.ReorderPhotosRequest;
import com.carlot.car_lot.service.CarPhotoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/photos")
@RequiredArgsConstructor
public class CarPhotoController {

    private final CarPhotoService carPhotoService;

    /** Uploads one photo (multipart form field named "file"). Role rules are decided later. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CarPhotoResponse upload(@PathVariable Long carId, @RequestParam("file") MultipartFile file) {
        return CarPhotoResponse.from(carPhotoService.addPhoto(carId, file));
    }

    /** Reorders the photos. Body: {"photoIds": [3, 1, 2]}. Role rules are decided later. */
    @PutMapping("/order")
    public List<CarPhotoResponse> reorder(@PathVariable Long carId,
                                          @Valid @RequestBody ReorderPhotosRequest request) {
        return carPhotoService.reorder(carId, request.photoIds()).stream()
                .map(CarPhotoResponse::from)
                .toList();
    }

    /** Deletes one photo of a car. Role rules are decided later. */
    @DeleteMapping("/{photoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long photoId) {
        carPhotoService.deletePhoto(carId, photoId);
    }
}
