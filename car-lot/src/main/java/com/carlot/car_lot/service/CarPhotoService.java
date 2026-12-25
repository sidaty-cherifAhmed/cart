package com.carlot.car_lot.service;

import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.entity.CarPhoto;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.CarPhotoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CarPhotoService {

    private static final int MAX_PHOTOS_PER_CAR = 10;

    private final CarPhotoRepository carPhotoRepository;
    private final CarService carService;
    private final FileStorageService fileStorageService;

    /** Adds a photo to a car; it goes to the end of the order. Limit: 10 photos per car. */
    public CarPhoto addPhoto(Long carId, MultipartFile file) {
        Car car = carService.getById(carId);   // 404 if the car does not exist

        long count = carPhotoRepository.countByCarId(carId);
        if (count >= MAX_PHOTOS_PER_CAR) {
            throw new BadRequestException("A car can have at most " + MAX_PHOTOS_PER_CAR + " photos");
        }

        String url = fileStorageService.store(file);   // validates type and content, saves the file

        CarPhoto photo = new CarPhoto();
        photo.setCar(car);
        photo.setUrl(url);
        photo.setSortOrder((short) count);

        try {
            return carPhotoRepository.save(photo);
        } catch (RuntimeException e) {
            fileStorageService.delete(url);   // do not leave an orphan file if the database save fails
            throw e;
        }
    }

    /**
     * Sets a new order for a car's photos. The list must contain every photo id of the car
     * exactly once; otherwise a photo could be lost or duplicated, so the request is rejected.
     */
    @Transactional
    public List<CarPhoto> reorder(Long carId, List<Long> orderedIds) {
        carService.getById(carId);   // 404 if the car does not exist

        List<CarPhoto> photos = carPhotoRepository.findByCarIdOrderBySortOrderAsc(carId);

        Set<Long> existingIds = photos.stream().map(CarPhoto::getId).collect(Collectors.toSet());
        boolean sameIds = orderedIds.size() == existingIds.size()
                && new HashSet<>(orderedIds).equals(existingIds);
        if (!sameIds) {
            throw new BadRequestException("photoIds must list every photo of this car exactly once");
        }

        Map<Long, CarPhoto> byId = photos.stream().collect(Collectors.toMap(CarPhoto::getId, p -> p));
        List<CarPhoto> result = new ArrayList<>();
        for (int i = 0; i < orderedIds.size(); i++) {
            CarPhoto photo = byId.get(orderedIds.get(i));
            photo.setSortOrder((short) i);
            result.add(photo);
        }
        return result;
    }

    /** Deletes one photo (database row and file), then renumbers the rest so the order has no gaps. */
    @Transactional
    public void deletePhoto(Long carId, Long photoId) {
        CarPhoto photo = carPhotoRepository.findById(photoId)
                .filter(p -> p.getCar().getId().equals(carId))   // the photo must belong to this car
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));

        carPhotoRepository.delete(photo);
        carPhotoRepository.flush();

        List<CarPhoto> remaining = carPhotoRepository.findByCarIdOrderBySortOrderAsc(carId);
        for (int i = 0; i < remaining.size(); i++) {
            remaining.get(i).setSortOrder((short) i);
        }

        fileStorageService.delete(photo.getUrl());
    }
}
