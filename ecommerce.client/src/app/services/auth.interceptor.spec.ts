import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from './api-base-url';
import { authInterceptor } from './auth.interceptor';
import { TokenService } from './token.service';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let token: string | null;

  beforeEach(() => {
    token = 'signed.jwt.token';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: TokenService, useValue: { getToken: () => token } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('attaches the bearer token to ECommerce API requests', () => {
    TestBed.inject(HttpClient).get(`${API_BASE_URL}/products`).subscribe();
    const request = http.expectOne(`${API_BASE_URL}/products`);

    expect(request.request.headers.get('Authorization')).toBe('Bearer signed.jwt.token');
    request.flush([]);
  });

  it('does not attach the token to login, registration, or external requests', () => {
    const client = TestBed.inject(HttpClient);
    client.post(`${API_BASE_URL}/auth/login`, {}).subscribe();
    client.post(`${API_BASE_URL}/auth/register`, {}).subscribe();
    client.get('https://example.test/api/data').subscribe();

    for (const url of [
      `${API_BASE_URL}/auth/login`,
      `${API_BASE_URL}/auth/register`,
      'https://example.test/api/data',
    ]) {
      const request = http.expectOne(url);
      expect(request.request.headers.has('Authorization')).toBe(false);
      request.flush({});
    }
  });
});
