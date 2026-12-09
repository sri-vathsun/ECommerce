import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { AuthResponse, Credentials } from '../models/cart';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = 'http://localhost:5003/api/auth';
  private readonly tokenState = new BehaviorSubject<string | null>(null);

  readonly token$ = this.tokenState.asObservable();
  readonly isAuthenticated$ = this.token$.pipe(map((token) => token !== null));

  get accessToken(): string | null {
    return this.tokenState.value;
  }

  register(credentials: Credentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.endpoint}/register`, credentials)
      .pipe(tap((response) => this.tokenState.next(response.accessToken)));
  }

  login(credentials: Credentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.endpoint}/login`, credentials)
      .pipe(tap((response) => this.tokenState.next(response.accessToken)));
  }

  logout(): void {
    this.tokenState.next(null);
  }
}
