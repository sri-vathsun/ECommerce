export interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
  isActive: boolean;
}

export type CategoryRequest = Omit<Category, 'categoryId'>;
