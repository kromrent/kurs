import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthSession, LoginRequest, RegisterRequest, UserRole } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageKey = 'restaurant-booking-session';
  private readonly sessionSignal = signal<AuthSession | null>(this.readSession());

  readonly session = computed(() => this.sessionSignal());

  login(payload: LoginRequest): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap((session) => this.storeSession(session))
    );
  }

  register(payload: RegisterRequest): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${environment.apiUrl}/auth/register`, payload).pipe(
      tap((session) => this.storeSession(session))
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.sessionSignal.set(null);
  }

  token(): string | null {
    return this.sessionSignal()?.token ?? null;
  }

  username(): string {
    return this.sessionSignal()?.username ?? '';
  }

  role(): UserRole | null {
    return this.sessionSignal()?.role ?? null;
  }

  isAuthenticated(): boolean {
    return !!this.sessionSignal();
  }

  isClient(): boolean {
    return this.role() === 'CLIENT';
  }

  isAdminLike(): boolean {
    return this.role() === 'ADMIN' || this.role() === 'MANAGER';
  }

  private storeSession(session: AuthSession): void {
    localStorage.setItem(this.storageKey, JSON.stringify(session));
    this.sessionSignal.set(session);
  }

  private readSession(): AuthSession | null {
    const rawValue = localStorage.getItem(this.storageKey);
    if (!rawValue) {
      return null;
    }

    try {
      return JSON.parse(rawValue) as AuthSession;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}
