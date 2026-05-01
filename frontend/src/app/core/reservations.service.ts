import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateReservationPayload, ReservationModel, UpdateReservationPayload } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private readonly http = inject(HttpClient);

  getMyReservations(): Observable<ReservationModel[]> {
    return this.http.get<ReservationModel[]>(`${environment.apiUrl}/reservations/my`);
  }

  createReservation(payload: CreateReservationPayload): Observable<ReservationModel> {
    return this.http.post<ReservationModel>(`${environment.apiUrl}/reservations`, payload);
  }

  updateReservation(id: number, payload: UpdateReservationPayload): Observable<ReservationModel> {
    return this.http.patch<ReservationModel>(`${environment.apiUrl}/reservations/${id}`, payload);
  }

  cancelReservation(id: number): Observable<ReservationModel> {
    return this.http.patch<ReservationModel>(`${environment.apiUrl}/reservations/${id}/cancel`, {});
  }
}
