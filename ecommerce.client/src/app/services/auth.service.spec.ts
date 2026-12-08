import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthResponse } from '../models/auth';
import { API_BASE_URL } from './api-base-url';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let tokens: TokenService;
  const response: AuthResponse = {
    userId: 3,
    name: 'Test Admin',
    email: 'admin@example.test',
    role: 'Admin',
    accessToken: 'test.jwt.token',
    tokenType: 'Bearer',
    expiresAt: '2026-12-08T10:00:00Z',
  };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenService);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('registers a customer, stores the returned token, and exposes the user role', () => {
    service.register({
      name: 'New Customer',
      email: 'customer@example.test',
      password: 'StrongPass1!',
    }).subscribe();
    http.expectOne(`${API_BASE_URL}/auth/register`).flush({
      ...response,
      role: 'Customer',
    });

    expect(tokens.getToken()).toBe(response.accessToken);
    expect(service.currentUser()?.role).toBe('Customer');
    expect(service.isCustomer()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('logs in and clears the token and auth state on logout', () => {
    service.login({ email: response.email, password: 'StrongPass1!' }).subscribe();
    http.expectOne(`${API_BASE_URL}/auth/login`).flush(response);
    expect(service.isAdmin()).toBe(true);
    expect(service.isAuthenticated()).toBe(true);

    service.logout();

    expect(tokens.getToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });
});
