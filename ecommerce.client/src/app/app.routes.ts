import { Routes } from '@angular/router';
import { adminGuard, authGuard, customerGuard } from './guards/auth.guards';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home')
        .then(m => m.Home)
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products/products')
        .then(m => m.Products)
  },
  {
    path: 'products/new',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/products/add-product')
        .then(m => m.AddProduct)
  },
  {
    path: 'products/:id/edit',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/products/edit-product')
        .then(m => m.EditProduct)
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('./pages/products/product-details')
        .then(m => m.ProductDetails)
  },
  {
    path: 'categories',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/categories/category-management')
        .then(m => m.CategoryManagement)
  },

  {
    path: 'cart',
    canActivate: [authGuard, customerGuard],
    loadComponent: () =>
      import('./pages/cart/cart')
        .then(m => m.Cart)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.Register)
  }

];