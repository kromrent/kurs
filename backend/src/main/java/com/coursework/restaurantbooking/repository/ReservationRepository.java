package com.coursework.restaurantbooking.repository;

import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByClientIdOrderByReservationDateDescStartTimeDesc(Long clientId);

    List<Reservation> findByClientIdAndStatusNotOrderByReservationDateDescStartTimeDesc(
            Long clientId,
            ReservationStatus status
    );

    List<Reservation> findAllByOrderByReservationDateDescStartTimeDesc();

    List<Reservation> findByDiningTableRestaurantIdAndReservationDateAndStatusInOrderByDiningTableTableNumberAscStartTimeAsc(
            Long restaurantId,
            LocalDate reservationDate,
            Collection<ReservationStatus> statuses
    );

    @Query("""
            select case when count(r) > 0 then true else false end
            from Reservation r
            where r.diningTable.id = :tableId
              and r.reservationDate = :reservationDate
              and r.status in :statuses
              and r.startTime < :endTime
              and r.endTime > :startTime
            """)
    boolean existsOverlappingReservation(
            @Param("tableId") Long tableId,
            @Param("reservationDate") LocalDate reservationDate,
            @Param("statuses") Collection<ReservationStatus> statuses,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    boolean existsByDiningTableRestaurantId(Long restaurantId);

    boolean existsByDiningTableId(Long tableId);

    boolean existsByDishesId(Long dishId);
}
