import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RestaurantAvailability, RestaurantDetails, RestaurantSummary } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class RestaurantsService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<RestaurantSummary[]> {
    return this.http.get<RestaurantSummary[]>(`${environment.apiUrl}/restaurants`);
  }

  getById(id: number): Observable<RestaurantDetails> {
    return this.http.get<RestaurantDetails>(`${environment.apiUrl}/restaurants/${id}`);
  }

  getAvailability(id: number, date: string): Observable<RestaurantAvailability> {
    return this.http.get<RestaurantAvailability>(`${environment.apiUrl}/restaurants/${id}/availability?date=${date}`);
  }
}
