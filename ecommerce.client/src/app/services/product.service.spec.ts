import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets products from the API', () => {
    service.getAll().subscribe((products) => expect(products).toEqual([]));

    const request = http.expectOne((request) => request.url === 'http://localhost:5003/api/products');
    expect(request.request.method).toBe('GET');
    request.flush({ items: [], totalCount: 0, page: 1, pageSize: 12, totalPages: 0 });
  });

  it('sends catalogue filters and pagination to the API', () => {
    service.search({
      keyword: 'mouse',
      categoryId: 2,
      minPrice: 10,
      maxPrice: 30,
      sortBy: 'price',
      descending: true,
      page: 2,
      pageSize: 5,
    }).subscribe();

    const request = http.expectOne((request) => request.url === 'http://localhost:5003/api/products');
    expect(request.request.params.get('keyword')).toBe('mouse');
    expect(request.request.params.get('categoryId')).toBe('2');
    expect(request.request.params.get('minPrice')).toBe('10');
    expect(request.request.params.get('maxPrice')).toBe('30');
    expect(request.request.params.get('sortBy')).toBe('price');
    expect(request.request.params.get('descending')).toBe('true');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('pageSize')).toBe('5');
    request.flush({ items: [], totalCount: 0, page: 2, pageSize: 5, totalPages: 0 });
  });

  it('gets a product by id', () => {
    service.getById(8).subscribe();

    const request = http.expectOne('http://localhost:5003/api/products/8');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('posts product creation data', () => {
    const product = {
      productName: 'Mouse',
      description: 'Wireless',
      price: 20,
      stockQuantity: 4,
      categoryId: 2,
      isActive: true,
    };
    service.create(product).subscribe();

    const request = http.expectOne('http://localhost:5003/api/products');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(product);
    request.flush({ productId: 1, ...product, categoryName: 'Accessories' });
  });

  it('uses the product id for update and delete', () => {
    const product = {
      productName: 'Mouse',
      description: 'Wireless',
      price: 20,
      stockQuantity: 4,
      categoryId: 2,
      isActive: true,
    };
    service.update(6, product).subscribe();
    const update = http.expectOne('http://localhost:5003/api/products/6');
    expect(update.request.method).toBe('PUT');
    update.flush({ productId: 6, ...product, categoryName: 'Accessories' });

    service.delete(6).subscribe();
    const deletion = http.expectOne('http://localhost:5003/api/products/6');
    expect(deletion.request.method).toBe('DELETE');
    deletion.flush(null);
  });
});
