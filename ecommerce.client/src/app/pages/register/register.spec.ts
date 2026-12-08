import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthResponse } from '../../models/auth';
import { AuthService } from '../../services/auth.service';
import { Register } from './register';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  const authService = {
    register: vi.fn(() => of<AuthResponse>({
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
    authService.register.mockClear();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Register);
    await fixture.whenStable();
  });

  it('requires valid registration details and a strong password', async () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    inputs[0].value = 'New Customer';
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[1].value = 'customer@example.test';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[2].value = 'StrongPass1!';
    inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button.disabled).toBe(false);
  });

  it('submits registration without accepting a role from the form', () => {
    fixture.componentInstance.form = {
      name: 'New Customer',
      email: 'customer@example.test',
      password: 'StrongPass1!',
    };

    fixture.componentInstance.submit();

    expect(authService.register).toHaveBeenCalledWith({
      name: 'New Customer',
      email: 'customer@example.test',
      password: 'StrongPass1!',
    });
  });
});
