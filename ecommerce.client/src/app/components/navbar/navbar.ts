import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  imports: [AsyncPipe, RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  readonly authenticated$ = this.authService.isAuthenticated$;

  logout(): void {
    this.authService.logout();
    this.cartService.clear();
  }
}
