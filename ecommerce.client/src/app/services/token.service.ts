import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly storageKey = 'ecommerce.access-token';

  getToken(): string | null {
    return sessionStorage.getItem(this.storageKey);
  }

  setToken(token: string): void {
    sessionStorage.setItem(this.storageKey, token);
  }

  clearToken(): void {
    sessionStorage.removeItem(this.storageKey);
  }
}
