import { Routes } from '@angular/router';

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
    loadComponent: () =>
      import('./pages/products/add-product')
        .then(m => m.AddProduct)
  },
  {
    path: 'products/:id/edit',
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
    loadComponent: () =>
      import('./pages/categories/category-management')
        .then(m => m.CategoryManagement)
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart')
        .then(m => m.Cart)
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/checkout/checkout')
        .then(m => m.Checkout)
  },
  {
    path: 'orders/confirmation/:id',
    loadComponent: () =>
      import('./pages/order-confirmation/order-confirmation')
        .then(m => m.OrderConfirmation)
  },
  {
    path: 'orders',
    loadComponent: () =>
      import('./pages/order-history/order-history')
        .then(m => m.OrderHistory)
  },
  {
    path: 'orders/:id',
    loadComponent: () =>
      import('./pages/order-details/order-details')
        .then(m => m.OrderDetails)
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