package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.enums.FuelType;
import com.carlot.car_lot.enums.Transmission;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Car data returned by the API.
 * TODO: decide who may see purchasePrice (planned: owner only) before exposing this to workers.
 */
public record CarResponse(
        Long id,
        String brand,
        String model,
        Short year,
        String color,
        String plateNumber,
        String vin,
        FuelType fuelType,
        Transmission transmission,
        Integer mileageKm,
        CarPurpose purpose,
        CarStatus status,
        Long purchasePrice,
        Long askingPrice,
        Long dailyRate,
        LocalDate arrivedAt,
        String notes,
        LocalDateTime createdAt,
        List<CarPhotoResponse> photos   // already ordered by sortOrder; the first one is the cover
) {

    public static CarResponse from(Car car) {
        return new CarResponse(
                car.getId(),
                car.getBrand(),
                car.getModel(),
                car.getYear(),
                car.getColor(),
                car.getPlateNumber(),
                car.getVin(),
                car.getFuelType(),
                car.getTransmission(),
                car.getMileageKm(),
                car.getPurpose(),
                car.getStatus(),
                car.getPurchasePrice(),
                car.getAskingPrice(),
                car.getDailyRate(),
                car.getArrivedAt(),
                car.getNotes(),
                car.getCreatedAt(),
                car.getPhotos().stream().map(CarPhotoResponse::from).toList()
        );
    }
}
