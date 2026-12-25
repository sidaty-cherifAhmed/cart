package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.CarPhoto;

public record CarPhotoResponse(Long id, String url, short sortOrder) {

    public static CarPhotoResponse from(CarPhoto photo) {
        return new CarPhotoResponse(photo.getId(), photo.getUrl(), photo.getSortOrder());
    }
}
