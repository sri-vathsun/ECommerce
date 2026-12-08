import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthResponse } from '../../models/auth';
import { AuthService } from '../../services/auth.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  const authService = {
    login: vi.fn(() => of<AuthResponse>({
      userId: 1,
      name: 'Customer',
      email: 'customer@example.test',
      role: 'Customer',
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresAt: '2026-12-08T10:00:00Z',
    })),
  };

  beforeEach(async () => {
    authService.login.mockClear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
  });

  it('disables submission until valid login fields are entered', async () => {
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('button') as HTMLButtonElement).disabled).toBe(true);

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    inputs[0].value = 'customer@example.test';
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[1].value = 'StrongPass1!';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect((fixture.nativeElement.querySelector('button') as HTMLButtonElement).disabled).toBe(false);
  });

  it('submits the email and password through AuthService', () => {
    fixture.componentInstance.form = { email: 'customer@example.test', password: 'StrongPass1!' };

    fixture.componentInstance.submit();

    expect(authService.login).toHaveBeenCalledWith({
      email: 'customer@example.test',
      password: 'StrongPass1!',
    });
  });
});
