import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('registers customers and keeps the returned bearer token in memory', () => {
    service.register({ email: 'shopper@example.com', password: 'StrongPassword1!' }).subscribe();
    const request = http.expectOne('http://localhost:5003/api/auth/register');
    expect(request.request.method).toBe('POST');
    request.flush({ accessToken: 'test-token', expiresAt: '2026-12-09T10:00:00Z' });

    expect(service.accessToken).toBe('test-token');
  });

  it('adds the bearer token to authorized API requests and clears it on logout', () => {
    service.login({ email: 'shopper@example.com', password: 'StrongPassword1!' }).subscribe();
    http.expectOne('http://localhost:5003/api/auth/login')
      .flush({ accessToken: 'test-token', expiresAt: '2026-12-09T10:00:00Z' });

    TestBed.inject(HttpClient)
      .get('http://localhost:5003/api/cart')
      .subscribe();
    const request = http.expectOne('http://localhost:5003/api/cart');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    request.flush({ items: [], total: 0 });

    service.logout();
    expect(service.accessToken).toBeNull();
  });
});
