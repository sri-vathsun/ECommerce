import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Category, CategoryRequest } from '../../models/category';
import { CategoryService } from '../../services/category.service';

@Component({
  imports: [FormsModule],
  selector: 'app-category-management',
  styleUrl: './category-management.scss',
  templateUrl: './category-management.html',
})
export class CategoryManagement implements OnInit {
  private readonly categoryService = inject(CategoryService);

  categories: Category[] = [];
  form: CategoryRequest = this.emptyForm();
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.messageFrom(error, 'Could not load categories.');
        this.loading = false;
      },
    });
  }

  saveCategory(): void {
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request = { ...this.form };
    const save = this.editingId === null
      ? this.categoryService.create(request)
      : this.categoryService.update(this.editingId, request);

    save.subscribe({
      next: () => {
        this.successMessage = this.editingId === null ? 'Category created.' : 'Category updated.';
        this.cancelEdit();
        this.saving = false;
        this.loadCategories();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.messageFrom(error, 'Could not save the category.');
        this.saving = false;
      },
    });
  }

  editCategory(category: Category): void {
    this.editingId = category.categoryId;
    this.form = {
      categoryName: category.categoryName,
      description: category.description,
      isActive: category.isActive,
    };
    this.successMessage = '';
    this.errorMessage = '';
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  deleteCategory(id: number): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.categoryService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted.';
        this.loadCategories();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.messageFrom(error, 'Could not delete the category.');
      },
    });
  }

  private emptyForm(): CategoryRequest {
    return { categoryName: '', description: '', isActive: true };
  }

  private messageFrom(error: HttpErrorResponse, fallback: string): string {
    return error.error?.detail ?? fallback;
  }
}
