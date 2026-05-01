import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  DishModel,
  DishUpsertPayload,
  ReservationModel,
  ReservationStatus,
  RestaurantDetails,
  RestaurantUpsertPayload,
  TableModel,
  TableUpsertPayload
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  createRestaurant(payload: RestaurantUpsertPayload): Observable<RestaurantDetails> {
    return this.http.post<RestaurantDetails>(`${environment.apiUrl}/admin/restaurants`, payload);
  }

  deleteRestaurant(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/restaurants/${id}`);
  }

  uploadRestaurantImages(restaurantId: number, files: File[]): Observable<RestaurantDetails> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.http.post<RestaurantDetails>(`${environment.apiUrl}/admin/restaurants/${restaurantId}/images`, formData);
  }

  deleteRestaurantImage(imageId: number): Observable<RestaurantDetails> {
    return this.http.delete<RestaurantDetails>(`${environment.apiUrl}/admin/restaurant-images/${imageId}`);
  }

  createTable(restaurantId: number, payload: TableUpsertPayload): Observable<TableModel> {
    return this.http.post<TableModel>(`${environment.apiUrl}/admin/restaurants/${restaurantId}/tables`, payload);
  }

  deleteTable(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/tables/${id}`);
  }

  createDish(restaurantId: number, payload: DishUpsertPayload): Observable<DishModel> {
    return this.http.post<DishModel>(`${environment.apiUrl}/admin/restaurants/${restaurantId}/dishes`, payload);
  }

  deleteDish(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/dishes/${id}`);
  }

  getReservations(): Observable<ReservationModel[]> {
    return this.http.get<ReservationModel[]>(`${environment.apiUrl}/admin/reservations`);
  }

  updateReservationStatus(id: number, status: ReservationStatus): Observable<ReservationModel> {
    return this.http.patch<ReservationModel>(`${environment.apiUrl}/admin/reservations/${id}/status`, { status });
  }
}
