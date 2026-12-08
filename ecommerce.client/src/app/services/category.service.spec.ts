import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets categories from the API', () => {
    service.getAll().subscribe((categories) => expect(categories).toEqual([]));

    const request = http.expectOne('http://localhost:5003/api/categories');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('posts category creation data', () => {
    const category = { categoryName: 'Books', description: 'Printed books', isActive: true };
    service.create(category).subscribe();

    const request = http.expectOne('http://localhost:5003/api/categories');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(category);
    request.flush({ categoryId: 1, ...category });
  });

  it('uses the category id for update and delete', () => {
    const category = { categoryName: 'Books', description: 'Printed books', isActive: true };
    service.update(3, category).subscribe();
    const update = http.expectOne('http://localhost:5003/api/categories/3');
    expect(update.request.method).toBe('PUT');
    update.flush({ categoryId: 3, ...category });

    service.delete(3).subscribe();
    const deletion = http.expectOne('http://localhost:5003/api/categories/3');
    expect(deletion.request.method).toBe('DELETE');
    deletion.flush(null);
  });
});
