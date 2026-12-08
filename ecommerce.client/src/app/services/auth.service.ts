import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, AuthUser, LoginRequest, RegisterRequest, UserRole } from '../models/auth';
import { API_BASE_URL } from './api-base-url';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(TokenService);
  private readonly currentUserState = signal<AuthUser | null>(this.readUserFromStoredToken());

  readonly currentUser = this.currentUserState.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserState() !== null);
  readonly isAdmin = computed(() => this.currentUserState()?.role === 'Admin');
  readonly isCustomer = computed(() => this.currentUserState()?.role === 'Customer');

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/register`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  logout(): void {
    this.tokens.clearToken();
    this.currentUserState.set(null);
  }

  hasRole(role: UserRole): boolean {
    return this.currentUserState()?.role === role;
  }

  private setSession(response: AuthResponse): void {
    this.tokens.setToken(response.accessToken);
    this.currentUserState.set({
      userId: response.userId,
      name: response.name,
      email: response.email,
      role: response.role,
    });
  }

  private readUserFromStoredToken(): AuthUser | null {
    const token = this.tokens.getToken();
    const payload = token?.split('.')[1];
    if (!token || !payload) {
      if (token) this.tokens.clearToken();
      return null;
    }

    try {
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
      if (!claims || typeof claims !== 'object') {
        this.tokens.clearToken();
        return null;
      }

      const values = claims as Record<string, unknown>;
      const userId = Number(values['sub'] ?? values['nameid']);
      const role = values['role'] ?? values['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      const name = values['name'] ?? values['unique_name'];
      const email = values['email'] ?? values['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
      const expiresAt = Number(values['exp']);
      if (!Number.isInteger(userId) || typeof name !== 'string' || typeof email !== 'string' ||
          (role !== 'Admin' && role !== 'Customer') || !Number.isFinite(expiresAt) ||
          expiresAt <= Math.floor(Date.now() / 1000)) {
        this.tokens.clearToken();
        return null;
      }

      return { userId, name, email, role };
    } catch {
      this.tokens.clearToken();
      return null;
    }
  }
}
