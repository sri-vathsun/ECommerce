import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL } from './api-base-url';
import { TokenService } from './token.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(TokenService).getToken();
  const isApiRequest = request.url.startsWith(`${API_BASE_URL}/`);
  const isPublicAuthRequest = request.url.endsWith('/auth/login') ||
    request.url.endsWith('/auth/register');

  if (!token || !isApiRequest || isPublicAuthRequest) {
    return next(request);
  }

  return next(request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }));
};
