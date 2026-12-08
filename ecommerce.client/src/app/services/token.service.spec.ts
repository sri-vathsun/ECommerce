import { TestBed } from '@angular/core/testing';
import { TokenService } from './token.service';

describe('TokenService', () => {
  let service: TokenService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenService);
  });

  afterEach(() => sessionStorage.clear());

  it('stores, retrieves, and removes the access token from session storage', () => {
    service.setToken('header.payload.signature');
    expect(service.getToken()).toBe('header.payload.signature');

    service.clearToken();

    expect(service.getToken()).toBeNull();
  });
});
