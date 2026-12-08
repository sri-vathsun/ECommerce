import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { adminGuard, authGuard, customerGuard } from './auth.guards';

describe('authentication guards', () => {
  let role: 'Admin' | 'Customer' | null;
  let authenticated: boolean;
  let router: Router;

  beforeEach(() => {
    role = null;
    authenticated = false;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => authenticated,
            isAdmin: () => role === 'Admin',
            isCustomer: () => role === 'Customer',
          },
        },
      ],
    });
    router = TestBed.inject(Router);
  });

  it('redirects anonymous users to login and preserves their requested route', () => {
    const result = runGuard(authGuard);

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toContain('returnUrl=%2Fcategories');
  });

  it('allows Admins but redirects Customers away from Admin routes', () => {
    role = 'Admin';
    authenticated = true;
    expect(runGuard(adminGuard)).toBe(true);

    role = 'Customer';
    const result = runGuard(adminGuard);
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/products');
  });

  it('allows Customers but redirects Admins away from Customer routes', () => {
    role = 'Customer';
    authenticated = true;
    expect(runGuard(customerGuard)).toBe(true);

    role = 'Admin';
    const result = runGuard(customerGuard);
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/categories');
  });

  function runGuard(guard: CanActivateFn): boolean | UrlTree {
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url: '/categories' } as RouterStateSnapshot)) as boolean | UrlTree;
  }
});
