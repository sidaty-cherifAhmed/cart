package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.CarPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CarPhotoRepository extends JpaRepository<CarPhoto, Long> {

    List<CarPhoto> findByCarIdOrderBySortOrderAsc(Long carId);

    long countByCarId(Long carId);
}
